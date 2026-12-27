-- Administrative registry only. No subscription/payment/entitlement changes.
-- Preserve key='premium' as legacy; never infer its seller from an old plan ID.
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '15s';

ALTER TABLE public.billing_plan_registry
  ADD COLUMN environment text NOT NULL DEFAULT 'legacy',
  ADD COLUMN seller_id text;

ALTER TABLE public.billing_plan_registry
  DROP CONSTRAINT billing_plan_registry_key_check,
  ADD CONSTRAINT billing_plan_registry_scope_check CHECK (
    (key = 'premium' AND environment = 'legacy' AND seller_id IS NULL)
    OR
    (environment IN ('test', 'production') AND seller_id IS NOT NULL
      AND seller_id ~ '^[1-9][0-9]{0,19}$'
      AND key = 'premium:' || environment || ':' || seller_id
      AND ((environment = 'test' AND seller_id = '3779671542')
        OR (environment = 'production' AND seller_id <> '3779671542')))
  ),
  ADD CONSTRAINT billing_plan_registry_seller_unique UNIQUE (environment, seller_id);

-- Existing RLS, grants, provider_plan_id uniqueness and old RPCs are unchanged.
NOTIFY pgrst, 'reload schema';
COMMIT;
