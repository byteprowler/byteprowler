-- Additive. Never seed from or write to the legacy totals, events or RPC.
begin;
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
  visit_day date not null,
  source_hash text not null,
  attempts integer not null default 1,
  primary key (visit_day, source_hash)
);

create function public.record_v3_homepage_visit(visit_day date, browser_hash text, source_hash text)
returns bigint
language plpgsql security definer set search_path = pg_catalog as $$
declare
  today date := (statement_timestamp() at time zone 'Africa/Lagos')::date;
  result bigint;
begin
  if visit_day is distinct from today or browser_hash is null or source_hash is null
     or browser_hash !~ '^[a-f0-9]{64}$' or source_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid visit';
  end if;

  -- Only short-lived V3 digests are pruned. Keep aggregate and legacy data.
  delete from v3_counter.limits where limits.visit_day < today;
  delete from v3_counter.receipts where receipts.visit_day < today;

  insert into v3_counter.limits as quota values (today, source_hash, 1)
    on conflict on constraint limits_pkey do update set attempts = quota.attempts + 1
    where quota.attempts < 60;
  if not found then return null; end if;

  insert into v3_counter.receipts values (today, browser_hash) on conflict do nothing;
  if found then
    update public.v3_homepage_total set count = count + 1 returning count into strict result;
  else
    select count into strict result from public.v3_homepage_total;
  end if;
  return result;
end $$;

revoke all on function public.record_v3_homepage_visit(date,text,text) from public, anon, authenticated;
grant execute on function public.record_v3_homepage_visit(date,text,text) to service_role;
commit;
