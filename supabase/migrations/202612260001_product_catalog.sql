-- The existing property ids, images, collections and event history remain stable.
-- Legacy real-estate columns stay in place for compatibility with existing rows.
alter table public.properties
  add column catalog_ready boolean not null default false,
  add column category text not null default 'otro' check (category in ('iphone','celular','electrodomestico','accesorio','otro')),
  add column brand text not null default '' check (length(brand) <= 80),
  add column model text not null default '' check (length(model) <= 120),
  add column condition text not null default 'usado' check (condition in ('nuevo','semitester','usado','reacondicionado')),
  add column storage_gb integer check (storage_gb > 0),
  add column ram_gb integer check (ram_gb > 0),
  add column power_watts integer check (power_watts > 0),
  add column capacity_liters numeric check (capacity_liters > 0),
  add column energy_rating text not null default '' check (length(energy_rating) <= 20),
  add column battery_health integer check (battery_health between 1 and 100),
  add column color_name text not null default '' check (length(color_name) <= 80),
  add column stock integer not null default 1 check (stock >= 0),
  add column warranty_months integer not null default 0 check (warranty_months between 0 and 120),
  add column box_included boolean not null default false,
  add column charger_included boolean not null default false,
  add column accessories text not null default '' check (length(accessories) <= 500),
  add column technical_specs text not null default '' check (length(technical_specs) <= 3000),
  add constraint product_battery_category check (battery_health is null or category in ('iphone','celular')),
  add constraint product_required_fields check (not catalog_ready or (length(trim(brand)) >= 2 and length(trim(model)) >= 2));

-- Old required property fields receive safe defaults for new catalog entries.
alter table public.properties
  alter column type set default 'otro',
  alter column operation set default 'venta',
  alter column province set default 'Argentina',
  alter column city set default 'Online',
  alter column total_area set default 1;

create or replace function private.enforce_limits() returns trigger language plpgsql security definer set search_path='' as $$
declare current_plan text; n integer; was_live boolean := false; is_live boolean; cap integer;
begin
 if auth.uid() is not null and new.owner_id<>auth.uid() then raise exception 'No tenés permisos sobre este recurso.'; end if;
 if tg_op='UPDATE' and new.owner_id<>old.owner_id then raise exception 'No se puede cambiar el propietario'; end if;
 if tg_table_name='collections' then
   if tg_op='UPDATE' and new.token<>old.token then raise exception 'El token no se puede modificar'; end if;
 end if;
 perform 1 from public.subscriptions where owner_id=new.owner_id for update;
 current_plan := private.effective_plan(new.owner_id);
 if tg_table_name='properties' then
   is_live := new.catalog_ready and not new.archived and new.status in ('disponible','reservada','vendida');
   if tg_op='UPDATE' then was_live := old.catalog_ready and not old.archived and old.status in ('disponible','reservada','vendida'); end if;
   if is_live and not was_live then
     select count(*) into n from public.properties where owner_id=new.owner_id and id<>new.id and catalog_ready and not archived and status in ('disponible','reservada','vendida');
     cap := case when current_plan='pro' then 1000 else 5 end;
     if n>=cap then raise exception 'Alcanzaste el límite de % productos publicados del plan %.',cap,current_plan; end if;
   end if;
 else
   if tg_op='UPDATE' then was_live := old.active; end if;
   if new.active and not was_live then
     select count(*) into n from public.collections where owner_id=new.owner_id and id<>new.id and active;
     cap := case when current_plan='pro' then 1000 else 1 end;
     if n>=cap then raise exception 'Alcanzaste el límite de % colecciones activas del plan %.',cap,current_plan; end if;
   end if;
 end if;
 return new;
end $$;

-- Existing real-estate entries remain private until explicitly converted.
create or replace function public.get_portfolio(p_username text) returns jsonb language sql stable security definer set search_path='' as $$
select jsonb_build_object('profile',private.public_profile(a),'properties',coalesce((select jsonb_agg(private.public_property(p) order by p.created_at desc) from public.properties p where p.owner_id=a.id and p.catalog_ready and not p.archived and (p.status in ('disponible','reservada') or (a.show_closed and p.status='vendida'))),'[]'::jsonb),'reviews',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'display_name',r.display_name,'rating',r.rating,'body',r.body,'response',r.response,'verified',r.verified,'created_at',r.created_at) order by r.created_at desc) from public.reviews r where r.owner_id=a.id and r.status='published'),'[]'::jsonb)) from public.profiles a where a.username=p_username and a.published $$;

create or replace function public.get_collection(p_token text) returns jsonb language sql stable security definer set search_path='' as $$
select jsonb_build_object('collection',jsonb_build_object('name',c.name,'description',c.description,'created_at',c.created_at,'token',c.token),'profile',private.public_profile(a),'properties',coalesce((select jsonb_agg(private.public_property(p) order by cp.position) from public.collection_properties cp join public.properties p on p.id=cp.property_id where cp.collection_id=c.id and p.catalog_ready and not p.archived and p.status in ('disponible','reservada','vendida')),'[]'::jsonb)) from public.collections c join public.profiles a on a.id=c.owner_id where c.token=p_token and c.active and a.published $$;

create or replace function public.public_media(p_path text) returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from public.profiles a where a.published and (a.avatar_path=p_path or a.cover_path=p_path)) or exists(select 1 from public.property_images i join public.properties p on p.id=i.property_id join public.profiles a on a.id=p.owner_id where i.path=p_path and a.published and p.catalog_ready and not p.archived and (p.status in ('disponible','reservada') or (p.status='vendida' and (a.show_closed or exists(select 1 from public.collection_properties cp join public.collections c on c.id=cp.collection_id where cp.property_id=p.id and c.active))))) $$;

create or replace function public.public_sitemap() returns jsonb language sql stable security definer set search_path='' as $$ select coalesce(jsonb_agg(x),'[]'::jsonb) from (select '/'||username as path from public.profiles where published union all select '/'||a.username||'/producto/'||p.slug from public.properties p join public.profiles a on a.id=p.owner_id where a.published and p.catalog_ready and not p.archived and (p.status in ('disponible','reservada') or (a.show_closed and p.status='vendida'))) x $$;

-- Seller profiles no longer need a professional real-estate license.
create or replace function private.profile_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare current_plan text;
begin
 if new.id<>old.id then raise exception 'Propietario inválido'; end if;
 perform 1 from public.subscriptions where owner_id=new.id for update;
 current_plan := private.effective_plan(new.id);
 if current_plan='free' and ((new.color<>old.color and new.color<>'#203859') or (new.cover_path is distinct from old.cover_path and new.cover_path is not null)) then raise exception 'La personalización de color y portada requiere Pro.'; end if;
 if new.published and (length(new.first_name)<2 or length(new.last_name)<2 or new.username is null or length(new.city)<2 or length(new.province)<2 or new.whatsapp !~ '^\+?[1-9][0-9]{9,14}$') then raise exception 'Completá los datos de tu tienda antes de publicar.'; end if;
 new.updated_at=now(); return new;
end $$;

alter table public.profiles alter column color set default '#203859';
update public.profiles set color='#203859' where color='#24594c' and private.effective_plan(id)='free';
