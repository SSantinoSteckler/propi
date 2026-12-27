-- Arrepentimiento y baja (Disposición 954/2025). Solo el servidor lee y escribe.
create table public.consumer_requests (
 id uuid primary key default gen_random_uuid(),
 code text not null unique,
 kind text not null check(kind in ('arrepentimiento','baja')),
 name text not null check(length(name) between 2 and 120),
 email text not null check(length(email) between 5 and 254),
 detail text not null default '' check(length(detail)<=600),
 status text not null default 'pendiente' check(status in ('pendiente','resuelta')),
 created_at timestamptz not null default now()
);
alter table public.consumer_requests enable row level security;
revoke all on public.consumer_requests from public,anon,authenticated;
grant select,insert,update on public.consumer_requests to service_role;
