// Reserve durably before contacting the provider. Never retry a POST here:
// ambiguous responses must be reconciled using the persisted external reference.
export async function reservedCreation<A, S, R>(dependencies: {
  reserve: () => Promise<A>;
  create: (agreement: A) => Promise<S>;
  persist: (agreement: A, subscription: S) => Promise<R>;
  failed: (agreement: A, error: unknown) => Promise<void>;
}): Promise<R> {
  const agreement = await dependencies.reserve();
  try {
    return await dependencies.persist(agreement, await dependencies.create(agreement));
  } catch (error) {
    await dependencies.failed(agreement, error);
    throw error;
  }
}

const isCanceled = (status: string) => ["cancelled", "canceled"].includes(status);

// An unpaid checkout is bound to the email it was created with, so a new attempt
// replaces it. Returns only once the provider confirms the old link is unusable:
// two live checkouts could charge twice. Anything already authorized is kept.
export async function retireUnpaidCheckout<S extends { status: string }>(dependencies: {
  read: () => Promise<S>;
  apply: (subscription: S) => Promise<void>;
  cancel: (subscription: S) => Promise<unknown>;
}): Promise<boolean> {
  let subscription = await dependencies.read();
  if (subscription.status === "pending") {
    await dependencies.cancel(subscription);
    subscription = await dependencies.read();
  }
  await dependencies.apply(subscription);
  return isCanceled(subscription.status);
}
