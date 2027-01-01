-- Additive. Never seed from or write to the legacy totals, events or RPC.
begin;
-- Require a clean first installation, including the public REST function name.
do $$
begin
  if exists (select from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public' and p.proname='record_v3_homepage_visit') then
    raise exception 'V3 RPC name already exists. Inspect instead of replacing it.';
  end if;
end $$;
create schema v3_counter;
revoke all on schema v3_counter from public, anon, authenticated, service_role;

create table public.v3_homepage_total (
  singleton boolean primary key default true check (singleton),
  count bigint not null default 0 check (count >= 0)
);
insert into public.v3_homepage_total default values;
alter table public.v3_homepage_total enable row level security;
revoke all on public.v3_homepage_total from public, anon, authenticated, service_role;
grant select on public.v3_homepage_total to service_role;

create table v3_counter.receipts (
  visit_day date not null,
  browser_hash text not null,
  primary key (visit_day, browser_hash)
);
create table v3_counter.limits (
  hour_start timestamp not null,
  source_hash text not null,
  accepted integer not null check (accepted between 1 and 60),
  primary key (hour_start, source_hash)
);

alter table v3_counter.limits enable row level security;
alter table v3_counter.receipts enable row level security;
revoke all on v3_counter.limits, v3_counter.receipts from public, anon, authenticated, service_role;

-- Only the private worker needs owner rights. No dynamic SQL or caller-selected relations.
create function v3_counter.record_visit(visit_day date, browser_hash text, source_hash text)
returns bigint
language plpgsql security definer set search_path = '' as $worker$
declare
  local_time timestamp := statement_timestamp() at time zone 'Africa/Lagos';
  today date := local_time::date;
  bucket timestamp := date_trunc('hour', local_time);
  result bigint;
begin
  if visit_day is distinct from today or browser_hash is null or source_hash is null
     or browser_hash !~ '^[a-f0-9]{64}$' or source_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid visit';
  end if;

  -- The unique insert waits for an in-flight copy, including one from a different network.
  insert into v3_counter.receipts values (today, browser_hash) on conflict do nothing;
  if not found then
    select count into strict result from public.v3_homepage_total;
    return result;
  end if;

  -- Budget new receipts only. Shared networks regain capacity every Lagos hour.
  insert into v3_counter.limits as quota values (bucket, source_hash, 1)
    on conflict on constraint limits_pkey do update set accepted = quota.accepted + 1
    where quota.accepted < 60;
  if not found then
    -- Only this transaction's new, uncounted receipt. A retry can succeed later.
    delete from v3_counter.receipts as r where r.visit_day = today and r.browser_hash = $2;
    return null;
  end if;

  delete from v3_counter.limits as q where q.hour_start < bucket;
  delete from v3_counter.receipts as r where r.visit_day < today;
  update public.v3_homepage_total set count = count + 1 returning count into strict result;
  return result;
end $worker$;

revoke all on function v3_counter.record_visit(date,text,text) from public, anon, authenticated;
grant usage on schema v3_counter to service_role;
grant execute on function v3_counter.record_visit(date,text,text) to service_role;

-- PostgREST exposes only this invoker. Do not expose the private schema.
create function public.record_v3_homepage_visit(visit_day date, browser_hash text, source_hash text)
returns bigint
language sql security invoker set search_path = '' as $$
  select v3_counter.record_visit($1, $2, $3)
$$;

revoke all on function public.record_v3_homepage_visit(date,text,text) from public, anon, authenticated;
grant execute on function public.record_v3_homepage_visit(date,text,text) to service_role;
notify pgrst, 'reload schema';
commit;
