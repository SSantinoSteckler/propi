import type { BillingStatus } from './types';

// Presentation only. Access and cancellation are still validated by the server.
export function billingPresentation(data: BillingStatus) {
  const a = data.agreement;
  const canceled = Boolean(a && ['cancelled', 'canceled'].includes(a.status));
  const open = Boolean(a && !canceled && a.creation_state !== 'failed');
  const ready = a?.creation_state === 'ready';
  const checkoutPending = Boolean(open && a?.status === 'pending');
  const renewable = Boolean(open && ready && ['authorized', 'paused'].includes(a!.status));
  const cancelLabel = data.entitlements.premium ? 'Cancelar renovación' : 'Cancelar suscripción';
  return {
    // An unpaid checkout is not a subscription: the form is offered again and the
    // server replaces the previous attempt.
    canceled, open, checkoutPending,
    priceConflict: Boolean(open && !checkoutPending && Number(a!.amount) !== data.catalog.amount),
    canCancel: renewable,
    canCheckout: Boolean(!data.entitlements.premium && data.available && (!open || checkoutPending)),
    cancelLabel,
  };
}
