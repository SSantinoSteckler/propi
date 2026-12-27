import { test, expect } from '@playwright/test';
import { retireUnpaidCheckout } from '../src/lib/billing/creation';

function provider(...statuses: string[]) {
  const calls: string[] = [];
  return { calls, dependencies: {
    read: async () => { calls.push('read'); return { status: statuses.length > 1 ? statuses.shift()! : statuses[0] }; },
    cancel: async () => { calls.push('cancel'); },
    apply: async (s: { status: string }) => { calls.push(`apply:${s.status}`); },
  } };
}

test('reintentar anula el checkout sin pagar y lo confirma antes de permitir otro', async () => {
  const { calls, dependencies } = provider('pending', 'cancelled');
  expect(await retireUnpaidCheckout(dependencies)).toBe(true);
  expect(calls).toEqual(['read', 'cancel', 'read', 'apply:cancelled']);
});

test('si se autorizó mientras tanto, no se cancela ni se habilita otro cobro', async () => {
  for (const status of ['authorized', 'paused']) {
    const { calls, dependencies } = provider(status);
    expect(await retireUnpaidCheckout(dependencies)).toBe(false);
    expect(calls).toEqual(['read', `apply:${status}`]);
  }
});

test('si Mercado Pago no confirma la anulación, no se crea otro checkout', async () => {
  expect(await retireUnpaidCheckout(provider('pending', 'pending').dependencies)).toBe(false);
  const { dependencies } = provider('pending');
  await expect(retireUnpaidCheckout({ ...dependencies, cancel: async () => { throw new Error('sin conexión'); } })).rejects.toThrow('sin conexión');
});
