import { test, expect } from '@playwright/test';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';

async function legacyDatabase() {
 const pg = new PGlite();
 await pg.exec('create role anon; create role authenticated; create role service_role bypassrls;');
 const original = await readFile('supabase/migrations/202610200001_billing.sql','utf8');
 const registry = original.match(/create table public\.billing_plan_registry[\s\S]*?grant all on public\.billing_plan_registry to service_role;/)?.[0];
 if (!registry) throw new Error('Original registry schema missing');
 await pg.exec(registry);
 await pg.exec("insert into public.billing_plan_registry(key,provider_plan_id,creation_started) values('premium','legacy-test-plan',true)");
 return pg;
}
const migration = () => readFile('supabase/migrations/202610200004_plan_registry_scope.sql','utf8');

test('registro Expand preserva datos heredados, escrituras antiguas, RLS y permisos',async()=>{
 const pg=await legacyDatabase();
 try {
  const fields='key,provider_plan_id,creation_started,created_at';
  const before=await pg.query(`select ${fields} from public.billing_plan_registry`);
  await pg.exec(await migration());
  expect((await pg.query(`select ${fields} from public.billing_plan_registry where key='premium'`)).rows).toEqual(before.rows);
  expect((await pg.query("select environment,seller_id from public.billing_plan_registry where key='premium'")).rows).toEqual([{environment:'legacy',seller_id:null}]);
  await pg.exec("set role service_role; insert into public.billing_plan_registry(key) values('premium') on conflict(key) do nothing; update public.billing_plan_registry set creation_started=true where key='premium'; reset role");
  expect((await pg.query(`select ${fields} from public.billing_plan_registry where key='premium'`)).rows).toEqual(before.rows);
  expect((await pg.query<{relrowsecurity:boolean}>("select relrowsecurity from pg_class where oid='public.billing_plan_registry'::regclass")).rows[0].relrowsecurity).toBe(true);
  for (const role of ['anon','authenticated']) {
   await pg.exec(`set role ${role}`);
   await expect(pg.query('select * from public.billing_plan_registry')).rejects.toThrow(/permission denied/);
   await expect(pg.exec("insert into public.billing_plan_registry(key) values('premium')")).rejects.toThrow(/permission denied/);
   await pg.exec('reset role');
  }
 } finally { await pg.close(); }
});

test('plan real y ficticio coexisten sin sobrescribir el legado y constraints rechazan ámbitos cruzados',async()=>{
 const pg=await legacyDatabase();
 try {
  await pg.exec(await migration());
  await pg.exec("set role service_role; insert into public.billing_plan_registry(key,environment,seller_id,provider_plan_id) values ('premium:production:101','production','101','real-plan'),('premium:test:3779671542','test','3779671542','test-plan'); reset role");
  expect((await pg.query<{count:number}>('select count(*)::int as count from public.billing_plan_registry')).rows[0].count).toBe(3);
  for (const values of [
   "('premium:production:3779671542','production','3779671542')",
   "('premium:test:101','test','101')",
   "('wrong-key','production','202')",
   "('premium:production:202','production',null)",
  ]) await expect(pg.exec(`insert into public.billing_plan_registry(key,environment,seller_id) values ${values}`)).rejects.toThrow(/check constraint/);
  await expect(pg.exec("insert into public.billing_plan_registry(key,environment,seller_id,provider_plan_id) values('premium:production:202','production','202','real-plan')")).rejects.toThrow(/unique constraint/);
  expect((await pg.query<{provider_plan_id:string}>("select provider_plan_id from public.billing_plan_registry where key='premium'")).rows[0].provider_plan_id).toBe('legacy-test-plan');
 } finally { await pg.close(); }
});

test('error durante migración revierte columnas y constraints sin alterar el registro anterior',async()=>{
 const pg=await legacyDatabase();
 try {
  await expect(pg.exec((await migration()).replace("NOTIFY pgrst", "SELECT 1/0; NOTIFY pgrst"))).rejects.toThrow(/division by zero/);
  await pg.exec('rollback');
  expect((await pg.query("select column_name from information_schema.columns where table_schema='public' and table_name='billing_plan_registry' and column_name='environment'")).rows).toHaveLength(0);
  expect((await pg.query<{provider_plan_id:string}>('select provider_plan_id from public.billing_plan_registry')).rows[0].provider_plan_id).toBe('legacy-test-plan');
  await expect(pg.exec("insert into public.billing_plan_registry(key) values('other')")).rejects.toThrow(/check constraint/);
 } finally { await pg.close(); }
});
