-- Lanzamiento gratuito: con el interruptor encendido, todas las cuentas tienen
-- los beneficios de Premium. No modifica suscripciones ni pagos.
-- Encender: update private.launch_settings set free_premium = true;
-- Apagar:   update private.launch_settings set free_premium = false;
create table private.launch_settings (
  singleton boolean primary key default true check (singleton),
  free_premium boolean not null default false
);
revoke all on private.launch_settings from public, anon, authenticated;
insert into private.launch_settings default values;

-- El cálculo original, basado en pagos verificados, se conserva sin cambios.
alter function private.effective_plan(uuid) rename to paid_plan;
create function private.effective_plan(p_owner uuid) returns text language sql stable security definer set search_path='' as $$
  select case when (select free_premium from private.launch_settings) then 'pro' else private.paid_plan(p_owner) end
$$;
revoke all on function private.effective_plan(uuid) from public, anon, authenticated;
