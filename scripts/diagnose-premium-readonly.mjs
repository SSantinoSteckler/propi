import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { adminRequestHeaders } from './billing-diagnostics.mjs';

// Fixed scope for the single authorized trial. Never invoke the application API,
// RPCs, reconciliation, or synchronization: those operations can write records.
const owner = '7fb70a50-e518-4ac7-a8f7-2d6d37130092';
const subscriptionId = 'a0efd976bf3d49e5aa111c7a4c186378';
const sellerId = '3779671542';
const buyerId = '3779671536';
const validDate = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
const safeId = value => /^[A-Za-z0-9_-]{1,128}$/.test(String(value || ''));
const safeStatus = value => ['pending','authorized','paused','cancelled','canceled','approved','processed','scheduled','recycling','rejected','in_process','refunded','charged_back','charged','failed','ignored','ready','creating','uncertain'].includes(value) ? value : 'OTHER_OR_ABSENT';

export async function diagnosePremium(env, send = fetch, emit = value => console.log(JSON.stringify(value))) {
  if (env.MERCADOPAGO_ENVIRONMENT !== 'test' || env.MERCADOPAGO_SELLER_ID !== sellerId ||
      env.BILLING_TEST_USER_ID !== owner || !env.MERCADOPAGO_ACCESS_TOKEN?.trim()) {
    emit({ stage: 'configuration', code: 'TEST_CONFIGURATION_REQUIRED' });
    return false;
  }
  async function get(stage, url, headers) {
    try {
      const response = await send(url, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(10000), headers });
      emit({ stage, code: `HTTP_${response.status}` });
      if (!response.ok) return null;
      return await response.json();
    } catch { emit({ stage, code: 'CONNECTION_OR_RESPONSE_ERROR' }); return null; }
  }
  const mp = (stage, path) => get(stage, 'https://api.mercadopago.com' + path, { Authorization: 'Bearer ' + env.MERCADOPAGO_ACCESS_TOKEN });
  const seller = await mp('seller_identity', '/users/me');
  if (!seller || String(seller.id) !== sellerId || seller.site_id !== 'MLA' || !seller.tags?.includes('test_user')) {
    emit({ stage: 'seller_identity', code: 'TEST_SELLER_NOT_VERIFIED' }); return false;
  }
  const s = await mp('subscription', '/preapproval/' + subscriptionId);
  if (!s || s.id !== subscriptionId || String(s.collector_id) !== sellerId || String(s.payer_id) !== buyerId) {
    emit({ stage: 'subscription', code: 'RESOURCE_OR_PARTIES_NOT_VERIFIED' }); return false;
  }
  emit({ stage: 'subscription', status: safeStatus(s.status), seller_matches: true, buyer_matches: true,
    amount_matches: Number(s.auto_recurring?.transaction_amount) === 14900,
    currency_matches: s.auto_recurring?.currency_id === 'ARS',
    monthly: s.auto_recurring?.frequency === 1 && s.auto_recurring?.frequency_type === 'months',
    has_free_trial: Boolean(s.auto_recurring?.free_trial),
    provider_version_valid: validDate(s.last_modified), reference_present: typeof s.external_reference === 'string' && Boolean(s.external_reference),
    next_payment_date_valid: validDate(s.next_payment_date) });

  const invoices = await mp('subscription_authorized_payment', '/authorized_payments/search?preapproval_id=' + subscriptionId + '&offset=0');
  if (invoices && !Array.isArray(invoices.results)) emit({ stage: 'subscription_authorized_payment', code: 'INVALID_INVOICE_RESPONSE' });
  if (Array.isArray(invoices?.results)) {
    emit({ stage: 'subscription_authorized_payment', count: invoices.results.length, more_pages: Number(invoices.paging?.total || 0) > invoices.results.length });
    for (const invoice of invoices.results.slice(0, 8)) {
      const matches = invoice.preapproval_id === subscriptionId;
      emit({ stage: 'invoice', subscription_matches: matches, status: safeStatus(invoice.status),
        amount_matches: Number(invoice.transaction_amount) === 14900, currency_matches: invoice.currency_id === 'ARS',
        reference_matches: !invoice.external_reference || String(invoice.external_reference) === s.external_reference,
        debit_date_valid: validDate(invoice.debit_date), provider_version_valid: validDate(invoice.last_modified),
        payment_id_present: safeId(invoice.payment?.id), payment_status: safeStatus(invoice.payment?.status) });
      if (!matches || !safeId(invoice.payment?.id)) continue;
      const p = await mp('payment', '/v1/payments/' + encodeURIComponent(String(invoice.payment.id)));
      if (p) emit({ stage: 'payment', id_matches: String(p.id) === String(invoice.payment.id), status: safeStatus(p.status),
        seller_matches: String(p.collector_id) === sellerId, buyer_matches: String(p.payer?.id) === buyerId,
        amount_matches: Number(p.transaction_amount) === 14900, currency_matches: p.currency_id === 'ARS',
        has_refund: Boolean(p.transaction_amount_refunded), approval_date_valid: validDate(p.date_approved),
        provider_version_valid: validDate(p.date_last_updated) });
    }
  }

  if (typeof s.external_reference === 'string' && s.external_reference.trim()) {
    const query = new URLSearchParams({ external_reference: s.external_reference, status: 'approved', limit: '20', offset: '0', sort: 'date_created', criteria: 'desc' });
    const approved = await mp('approved_payments_search', '/v1/payments/search?' + query);
    if (approved && !Array.isArray(approved.results)) emit({ stage: 'approved_payments_search', code: 'INVALID_PAYMENT_RESPONSE' });
    if (Array.isArray(approved?.results)) emit({ stage: 'approved_payments_search', count: approved.results.length,
      more_pages: Number(approved.paging?.total || 0) > approved.results.length,
      payments: approved.results.slice(0, 8).map(p => ({ status: safeStatus(p.status),
        seller_matches: String(p.collector_id) === sellerId, buyer_matches: String(p.payer?.id) === buyerId,
        reference_matches: p.external_reference === s.external_reference,
        amount_matches: Number(p.transaction_amount) === 14900, currency_matches: p.currency_id === 'ARS',
        linked_invoice_found: Array.isArray(invoices?.results) && invoices.results.some(i => String(i.payment?.id) === String(p.id)),
      })) });
  }

  if (env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SECRET_KEY) {
    try {
      const origin = new URL(env.NEXT_PUBLIC_SUPABASE_URL).origin;
      const read = async (stage, table, query) => {
        const url = new URL('/rest/v1/' + table, origin);
        for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
        const headers = adminRequestHeaders(url, {}, env.SUPABASE_SECRET_KEY, origin);
        return get(stage, url.href, headers);
      };
      const agreements = await read('database_agreement', 'billing_test_agreements', {
        select: 'status,creation_state,sync_error,last_synced_at,external_reference', owner_id: 'eq.' + owner,
        environment: 'eq.test', seller_id: 'eq.' + sellerId, provider_subscription_id: 'eq.' + subscriptionId, limit: '1',
      });
      if (Array.isArray(agreements)) emit({ stage: 'database_agreement', found: agreements.length === 1,
        status: safeStatus(agreements[0]?.status), creation_state: safeStatus(agreements[0]?.creation_state),
        sync_error: agreements[0]?.sync_error === true, reference_matches: agreements[0]?.external_reference === s.external_reference });
      const events = await read('database_webhooks', 'billing_test_webhook_events', {
        select: 'event_type,processing_status,attempts,resource_id,created_at', environment: 'eq.test', seller_id: 'eq.' + sellerId,
        order: 'created_at.desc', limit: '10',
      });
      if (Array.isArray(events)) emit({ stage: 'database_webhooks', events: events.map(e => ({
        type: ['subscription_preapproval','subscription_authorized_payment','payment','subscription_preapproval_plan'].includes(e.event_type) ? e.event_type : 'OTHER',
        status: safeStatus(e.processing_status), attempts: Number.isSafeInteger(e.attempts) ? e.attempts : null,
        subscription_event_matches: e.event_type === 'subscription_preapproval' && e.resource_id === subscriptionId,
        invoice_event_matches: e.event_type === 'subscription_authorized_payment' && Array.isArray(invoices?.results) && invoices.results.some(i => String(i.id) === e.resource_id),
        payment_event_matches: e.event_type === 'payment' && Array.isArray(invoices?.results) && invoices.results.some(i => String(i.payment?.id) === e.resource_id),
        simulation_id: e.resource_id === '123456',
      })) });
    } catch { emit({ stage: 'database_readonly', code: 'CONFIGURATION_OR_TRANSPORT_ERROR' }); }
  } else emit({ stage: 'database_readonly', code: 'CONFIGURATION_MISSING' });
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const env = parseEnv(readFileSync('.env.local', 'utf8'));
    if (!await diagnosePremium(env)) process.exitCode = 1;
    const log = '.next/dev/logs/next-development.log';
    if (existsSync(log)) {
      const text = readFileSync(log, 'utf8').replace(/\\"/g, '"');
      // Fixed allowlist only; never print raw Next.js log lines or exceptions.
      const allowed = new Set(['PROVIDER_UNAVAILABLE','PROVIDER_TIMEOUT','DATABASE_UNAVAILABLE','TEMPORARY_ERROR','UNCLASSIFIED_ERROR','INVALID_SIGNATURE','WEBHOOK_SECRET_MISSING','BILLING_NOT_CONFIGURED','INVALID_TEST_CONFIGURATION','AWAITING_CORRELATION','SYNC_BATCH_LIMIT']);
      const matches = [...text.matchAll(/"stage":"(validation|dependencies|scope|database_client|rate_limit|event_store|event_processing)","code":"([A-Z_]+)"/g)]
        .filter(m => allowed.has(m[2])).slice(-10).map(m => ({ stage: m[1], code: m[2] }));
      console.log(JSON.stringify({ stage: 'local_webhook_diagnostics', errors: matches, historical_not_correlated: true }));
    }
  } catch { console.error('No se pudo completar el diagnóstico de lectura. No se muestran datos privados.'); process.exitCode = 1; }
}
