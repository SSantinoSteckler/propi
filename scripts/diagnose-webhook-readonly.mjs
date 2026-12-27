import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

// No Supabase client, webhook replay, or write-capable HTTP method is used here.
const emit = (stage, code) => console.log(JSON.stringify({ stage, code }));
let stage = 'configuration';
try {
  const env = parseEnv(readFileSync('.env.local', 'utf8'));
  const id = process.argv[2];
  if (process.argv.length !== 3 || !/^[A-Za-z0-9_-]{1,128}$/.test(id || '') ||
      env.MERCADOPAGO_ENVIRONMENT !== 'test' || env.MERCADOPAGO_SELLER_ID !== '3779671542' ||
      env.BILLING_TEST_USER_ID !== '7fb70a50-e518-4ac7-a8f7-2d6d37130092' ||
      !env.MERCADOPAGO_ACCESS_TOKEN?.trim()) {
    emit(stage, 'CONFIGURATION_REJECTED'); process.exitCode = 1;
  } else {
    const get = async (path) => {
      const response = await fetch('https://api.mercadopago.com' + path, {
        method: 'GET', redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + env.MERCADOPAGO_ACCESS_TOKEN },
      });
      if (!response.ok) { emit(stage, 'PROVIDER_HTTP_' + response.status); return null; }
      const resource = await response.json();
      return resource;
    };
    stage = 'seller_identity';
    const seller = await get('/users/me');
    if (!seller || String(seller.id) !== '3779671542' || seller.site_id !== 'MLA' ||
        !Array.isArray(seller.tags) || !seller.tags.includes('test_user')) {
      emit(stage, 'SELLER_NOT_VERIFIED'); process.exitCode = 1;
    } else {
      emit(stage, 'TEST_SELLER_VERIFIED');
      for (const [name, path] of [
        ['subscription_lookup', '/preapproval/'],
        ['invoice_lookup', '/authorized_payments/'],
      ]) {
        stage = name;
        const resource = await get(path + encodeURIComponent(id));
        if (resource) emit(stage, 'RESOURCE_EXISTS');
        else process.exitCode = 1;
      }
    }
  }
} catch {
  emit(stage, stage === 'configuration' ? 'CONFIGURATION_UNREADABLE' : 'CONNECTION_OR_RESPONSE_ERROR');
  process.exitCode = 1;
}
