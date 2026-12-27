import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { BillingDatabaseError, databaseResult, inspectAdminConfig, assertAdminConfig, adminRequestHeaders, nodeRuntime, userAgentType, inspectHttpResponse } from './billing-diagnostics.mjs';
const runtime = nodeRuntime();
const require = createRequire(import.meta.url);
const loadedEnv = require('@next/env').loadEnvConfig(process.cwd());
const catalog = JSON.parse(await readFile(new URL('../src/lib/billing/catalog.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);
const overrides = {};
for (const [flag, name] of [['--environment','MERCADOPAGO_ENVIRONMENT'],['--seller-id','MERCADOPAGO_SELLER_ID'],['--site-url','NEXT_PUBLIC_SITE_URL']]) {
 const index = args.indexOf(flag);
 if (index >= 0) {
  if (!args[index+1] || args[index+1].startsWith('--')) throw new Error('Falta el valor de una opción administrativa.');
  overrides[name] = args[index+1]; args.splice(index,2);
 }
}
const settings = {...process.env,...overrides};
const environment = settings.MERCADOPAGO_ENVIRONMENT;
const sellerId = settings.MERCADOPAGO_SELLER_ID;
const registryKey = `premium:${environment}:${sellerId}`;
const lockKey = `billing-plan:${registryKey}`;
if (args.includes('--help')) {
 console.log('billing:plan [--dry-run | --diagnose | --verify-seller | --search | --create | --adopt ID] [--environment production|test --seller-id ID --site-url ORIGEN_HTTPS]. --search y --verify-seller solo consultan Mercado Pago. --create busca/reutiliza antes de crear; nunca cobra ni crea suscripciones.');
 process.exit(0);
}
const create = args.length === 1 && args[0] === '--create';
const preview = args.length === 1 && args[0] === '--dry-run';
const verifySeller = args.length === 1 && args[0] === '--verify-seller';
const diagnose = args.length === 1 && args[0] === '--diagnose';
const search = args.length === 1 && args[0] === '--search';
const adopt = args.length === 2 && args[0] === '--adopt' ? args[1] : null;
if (args.length && !create && !adopt && !preview && !verifySeller && !diagnose && !search) throw new Error('Usá --help para consultar las opciones.');
const required = ['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SECRET_KEY','MERCADOPAGO_ACCESS_TOKEN','NEXT_PUBLIC_SITE_URL'];
function returnUrl(value) {
 const site = new URL(value);
 if (site.protocol !== 'https:' || site.username || site.password || site.port || site.pathname !== '/' || site.search || site.hash || ['localhost','127.0.0.1','[::1]'].includes(site.hostname)) throw new Error('NEXT_PUBLIC_SITE_URL debe ser un origen HTTPS público, sin ruta.');
 return `${site.origin}/dashboard/billing/return`;
}
const planBody = (backUrl) => ({reason:catalog.name,auto_recurring:{frequency:catalog.frequency,frequency_type:catalog.frequencyType,transaction_amount:catalog.amount,currency_id:catalog.currency},back_url:backUrl});
if (preview) {
 const missing = required.filter(name => !settings[name]?.trim());
 if (!['production','test'].includes(environment)) missing.push('MERCADOPAGO_ENVIRONMENT');
 if (!/^[1-9][0-9]{0,19}$/.test(sellerId || '')) missing.push('MERCADOPAGO_SELLER_ID');
 let backUrl = null;
 try { if (settings.NEXT_PUBLIC_SITE_URL) backUrl = returnUrl(settings.NEXT_PUBLIC_SITE_URL); }
 catch { missing.push('NEXT_PUBLIC_SITE_URL (origen HTTPS inválido)'); }
 console.log(JSON.stringify({mode:'preview',externalRequests:0,accessTokenConfigured:Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN?.trim()),missing,environment,sellerId,registryKey,request:{method:'POST',url:'https://api.mercadopago.com/preapproval_plan',body:planBody(backUrl)},idSavedIn:'public.billing_plan_registry',environmentVariable:'MERCADOPAGO_PRO_PLAN_ID'},null,2));
 process.exit(0);
}
let db, lease, networkCode = null, authenticationHeaders = null, transportDiagnostics = null;
async function api(path, body) {
 const response = await fetch(`https://api.mercadopago.com${path}`, {
  method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(10000),
  headers: {Authorization:`Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`, 'Content-Type':'application/json'},
  body: body ? JSON.stringify(body) : undefined,
 });
 if (!response.ok) throw new Error(`Mercado Pago respondió HTTP ${response.status}. No se muestran datos sensibles.`);
 try { return await response.json(); }
 catch { throw new Error('Mercado Pago devolvió una respuesta JSON inválida. No se muestra el cuerpo.'); }
}
function check(result, operation = 'billing_plan_registry') { return databaseResult(result,operation,networkCode,transportDiagnostics?.response); }
function connectAdmin() {
 const config = inspectAdminConfig(process.env,loadedEnv.loadedEnvFiles);
 assertAdminConfig(config);
 return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:async (input,options) => {
  networkCode = null;
  const key = process.env.SUPABASE_SECRET_KEY;
  const headers = adminRequestHeaders(input,options,key,process.env.NEXT_PUBLIC_SUPABASE_URL);
  const target = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  const method = options?.method || (input instanceof Request ? input.method : 'GET');
  if (diagnose && (method !== 'GET' || target.pathname !== '/rest/v1/billing_plan_registry')) throw new Error('El diagnóstico solo admite GET del registro administrativo.');
  authenticationHeaders = {apiKeyHeaderMatchesConfigured:headers.get('apikey') === key,authorizationHeaderPresent:headers.has('authorization'),secretKeyUsedAsBearer:key.startsWith('sb_secret_') && headers.get('authorization') === `Bearer ${key}`};
  transportDiagnostics = {runtime,method,endpoint:`${target.origin}${target.pathname}`,queryParameterNames:[...target.searchParams.keys()],restEndpointCorrect:target.pathname === '/rest/v1/billing_plan_registry',userAgent:{type:userAgentType(headers.get('user-agent')),value:headers.get('user-agent'),incomingHeaderType:userAgentType(new Headers(options?.headers).get('user-agent'))},response:null};
  try {
   const response = await fetch(input,{...options,headers,signal:AbortSignal.timeout(10000),redirect:'error'});
   if (diagnose) transportDiagnostics.response = await inspectHttpResponse(response,[key]);
   return response;
  }
  catch (error) {
   const rawCode = error.cause?.code || error.code || (error.name === 'TimeoutError' ? 'ETIMEDOUT' : 'NETWORK_ERROR');
   networkCode = ['EACCES','EPERM','ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ECONNRESET','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','CERT_HAS_EXPIRED','DEPTH_ZERO_SELF_SIGNED_CERT'].includes(rawCode) ? rawCode : 'NETWORK_ERROR';
   throw error;
  }
 }}});
}
function report(error) {
 if (error instanceof BillingDatabaseError) console.error(JSON.stringify({...error.diagnostic,message:error.message},null,2));
 else console.error(error instanceof Error && !/fetch|network|connect/i.test(error.message) ? error.message : 'Error de comunicación. Revisá el registro antes de reintentar una creación.');
}
if (diagnose) {
 console.log(JSON.stringify({mode:'diagnose',readOnly:true,runtime,configuration:inspectAdminConfig(process.env,loadedEnv.loadedEnvFiles)},null,2));
 try {
  db = connectAdmin();
  const registry = check(await db.from('billing_plan_registry').select('key,provider_plan_id,creation_started').eq('key',environment && sellerId ? registryKey : 'premium').maybeSingle(),'SELECT public.billing_plan_registry');
  console.log(JSON.stringify({registryAccessible:true,projectKeyValidatedByApi:true,authenticationHeaders,transport:transportDiagnostics,registryRowExists:Boolean(registry),registeredPlanId:registry?.provider_plan_id || null,creationStarted:registry?.creation_started || false,mutations:0,mercadoPagoRequests:0},null,2));
 } catch (error) {
  console.log(JSON.stringify({authenticationHeaders,transport:transportDiagnostics,projectKeyValidatedByApi:transportDiagnostics?.response?.httpStatus === 401 ? false : null,mutations:0,mercadoPagoRequests:0},null,2));
  report(error); process.exitCode = 1;
 }
 process.exit(process.exitCode || 0);
}
function validateScope() {
 if (!['production','test'].includes(environment) || !/^[1-9][0-9]{0,19}$/.test(sellerId || '')) throw new Error('Indicá --environment y --seller-id para identificar explícitamente el vendedor.');
 if ((environment === 'test') !== (sellerId === '3779671542')) throw new Error('El entorno no corresponde al vendedor esperado.');
 const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
 const localContents = loadedEnv.loadedEnvFiles.find(file => file.path === '.env.local')?.contents || '';
 const match = localContents.match(/^\s*(?:export\s+)?MERCADOPAGO_ACCESS_TOKEN\s*=\s*(?:"([^"]*)"|'([^']*)'|([^#\r\n]*))/m);
 const localToken = match ? (match[1] ?? match[2] ?? match[3]).trim() : undefined;
 if (!token?.trim() || /\s/.test(token)) throw new Error('Falta el token o contiene espacios.');
 if (localToken && localToken !== token) throw new Error('El token del entorno difiere de .env.local. Se cancela la consulta para evitar usar otra cuenta.');
}
async function verifyIdentity() {
 validateScope();
 const seller = await api('/users/me');
 const testUser = Array.isArray(seller.tags) && seller.tags.includes('test_user');
 if (String(seller.id) !== sellerId || seller.site_id !== 'MLA' || testUser !== (environment === 'test')) throw new Error('La identidad del token no coincide con el vendedor argentino y el entorno esperados.');
 return {id:seller.id,site_id:seller.site_id,test_user_tag_present:testUser,environment,identityConfirmed:true};
}
function validatePlan(plan, backUrl, expectedId) {
 const r = plan?.auto_recurring;
 if (!plan || plan.id !== expectedId || String(plan.collector_id) !== sellerId || plan.reason !== catalog.name || plan.status !== 'active' || plan.back_url !== backUrl || !r || Number(r.transaction_amount) !== catalog.amount || r.currency_id !== catalog.currency || r.frequency !== catalog.frequency || r.frequency_type !== catalog.frequencyType || r.free_trial || r.repetitions || r.end_date) throw new Error('El plan no coincide con el catálogo, el vendedor o la URL de retorno de Propi. No se reemplaza ni se crea otro automáticamente.');
}
function planId(id) {
 if (!/^[A-Za-z0-9_-]{1,128}$/.test(id || '')) throw new Error('ID de plan inválido.');
 return id;
}
async function searchPlans() {
 const results = [], seen = new Set();
 let offset = 0;
 for (let page = 0; page < 50; page++) {
  const query = new URLSearchParams({q:catalog.name,offset:String(offset)});
  const data = await api('/preapproval_plan/search?' + query);
  const paging = data?.paging;
  if (!Array.isArray(data?.results) || !paging || paging.offset !== offset || !Number.isSafeInteger(paging.total) || paging.total < 0 || !Number.isSafeInteger(paging.limit) || paging.limit < 1 || data.results.length > paging.limit || offset + data.results.length > paging.total) throw new Error('Búsqueda de planes incompleta o inválida. No se permite crear.');
  for (const plan of data.results) {
   const id = planId(plan.id);
   if (seen.has(id) || String(plan.collector_id) !== sellerId) throw new Error('Resultados duplicados o de otro vendedor. No se permite crear.');
   seen.add(id);
   if (plan.reason === catalog.name) results.push(plan);
  }
  if (seen.size > 500) throw new Error('La búsqueda supera el presupuesto seguro. No se permite crear.');
  offset += data.results.length;
  if (offset >= paging.total) return results;
  if (!data.results.length) throw new Error('Búsqueda incompleta. No se permite crear.');
 }
 throw new Error('Búsqueda incompleta. No se permite crear.');
}
if (verifySeller || search) {
 try {
  const identity = await verifyIdentity();
  if (verifySeller) console.log(JSON.stringify({...identity,method:'GET',endpoint:'/users/me',resourcesCreated:0},null,2));
  else {
   const plans = await searchPlans();
   console.log(JSON.stringify({identity,searchComplete:true,resourcesCreated:0,plans:plans.map(p=>({id:p.id,status:p.status,sellerMatches:String(p.collector_id)===sellerId,amount:p.auto_recurring?.transaction_amount,currency:p.auto_recurring?.currency_id}))},null,2));
  }
 } catch (error) { report(error); process.exitCode = 1; }
 process.exit(process.exitCode || 0);
}
try {
 // Verify the expected seller before any database writes or external mutation.
 await verifyIdentity();
 for (const name of required) if (!settings[name]) throw new Error(`Falta configurar ${name}.`);
 const backUrl = returnUrl(settings.NEXT_PUBLIC_SITE_URL);
 db = connectAdmin();
 const row = async () => check(await db.from('billing_plan_registry').select('*').eq('key',registryKey).maybeSingle(),'SELECT public.billing_plan_registry') || {};
 let registry = await row();
 const readPlan = async id => { planId(id); const plan = await api(`/preapproval_plan/${encodeURIComponent(id)}`); validatePlan(plan,backUrl,id); return plan; };
 // Never silently replace the test plan ID left in a local environment file.
 if (process.env.MERCADOPAGO_PRO_PLAN_ID) await readPlan(process.env.MERCADOPAGO_PRO_PLAN_ID);
 if (adopt) await readPlan(adopt);
 if (create || adopt) {
  lease = check(await db.rpc('billing_acquire_lock',{p_key:lockKey,p_seconds:120}),'RPC billing_acquire_lock');
  if (!lease) throw new Error('Ya hay otro proceso administrando este vendedor y entorno.');
  check(await db.from('billing_plan_registry').upsert({key:registryKey,environment,seller_id:sellerId},{onConflict:'key',ignoreDuplicates:true}),'UPSERT public.billing_plan_registry');
  registry = await row();
 }
 const configured = process.env.MERCADOPAGO_PRO_PLAN_ID || registry.provider_plan_id;
 if ((process.env.MERCADOPAGO_PRO_PLAN_ID && registry.provider_plan_id && configured !== registry.provider_plan_id) || (adopt && registry.provider_plan_id && adopt !== registry.provider_plan_id)) throw new Error('El ID difiere del registro de este vendedor. No se sobrescribe el plan registrado.');
 let id = adopt || configured;
 if (!id) {
  if (!create) throw new Error('No hay plan registrado para este vendedor. Revisá --search y --dry-run antes de autorizar --create.');
  if (registry.creation_started) throw new Error('Hubo un intento anterior. Revisá --search y usá --adopt ID; no se repite un POST ambiguo.');
  const matches = await searchPlans();
  if (matches.length > 1) throw new Error('Existe más de un plan con este nombre. Revisalos y elegí --adopt ID explícitamente.');
  if (matches.length === 1) {
   id = planId(matches[0].id);
   await readPlan(id);
  } else {
   // Durable claim precedes POST. A crash/timeout never authorizes a second POST.
   const claimed = check(await db.from('billing_plan_registry').update({creation_started:true}).eq('key',registryKey).eq('creation_started',false).select('key'),'UPDATE billing_plan_registry.creation_started');
   if (claimed.length !== 1) throw new Error('Otro proceso ya inició la creación.');
   const plan = await api('/preapproval_plan',planBody(backUrl));
   id = planId(plan.id);
   // Persist before verification: a failed GET must not lose the returned ID.
   check(await db.from('billing_plan_registry').update({provider_plan_id:id}).eq('key',registryKey),'UPDATE billing_plan_registry.provider_plan_id');
   console.log(`ID del plan creado y guardado: ${id}. Se verificará ahora con Mercado Pago.`);
  }
 }
 await readPlan(id);
 if (create || adopt) check(await db.from('billing_plan_registry').update({provider_plan_id:id,creation_started:true}).eq('key',registryKey),'UPDATE billing_plan_registry (validated)');
 console.log(`Plan validado para ${environment}, vendedor ${sellerId}. Configurá MERCADOPAGO_PRO_PLAN_ID=${id} en el servidor correspondiente. No se creó ninguna suscripción ni se realizó un cobro.`);
} catch (error) {
 report(error); process.exitCode = 1;
} finally {
 if (db && lease) await db.rpc('billing_release_lock',{p_key:lockKey,p_token:lease});
}
