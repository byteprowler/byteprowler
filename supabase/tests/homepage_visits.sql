-- Disposable, freshly migrated database ONLY. Run as migration owner.
-- All fixtures roll back. Do not use this as a production smoke test.
begin;
set local timezone = 'Pacific/Honolulu';
set local plpgsql.check_asserts = on;
do $$
declare
  d date := (statement_timestamp() at time zone 'Africa/Lagos')::date;
  initial bigint;
  role_name text;
  rpc regprocedure := 'public.record_v3_homepage_visit(date,text,text)'::regprocedure;
  worker regprocedure := 'v3_counter.record_visit(date,text,text)'::regprocedure;
begin
  select count into strict initial from public.v3_homepage_total;
  assert not (select prosecdef from pg_proc where oid = rpc);
  assert (select prosecdef from pg_proc where oid = worker);
  assert (select count(*) = 3 and bool_and(relrowsecurity) from pg_class
    where oid in ('public.v3_homepage_total'::regclass, 'v3_counter.receipts'::regclass, 'v3_counter.limits'::regclass));
  foreach role_name in array array['anon','authenticated'] loop
    assert not has_function_privilege(role_name, rpc, 'execute');
    assert not has_function_privilege(role_name, worker, 'execute');
    assert not has_schema_privilege(role_name, 'v3_counter', 'usage');
    assert not has_table_privilege(role_name, 'public.v3_homepage_total', 'select,insert,update,delete');
  end loop;
  assert has_function_privilege('service_role', rpc, 'execute');
  assert not has_table_privilege('service_role', 'public.v3_homepage_total', 'update,insert,delete');
  assert not has_table_privilege('service_role', 'v3_counter.receipts', 'select,insert,update,delete');
  assert not has_table_privilege('service_role', 'v3_counter.limits', 'select,insert,update,delete');

  insert into v3_counter.receipts values (d-1, repeat('f',64));
  insert into v3_counter.limits values (d-1, repeat('b',64),60);
  assert public.record_v3_homepage_visit(d, repeat('f',64), repeat('b',64)) = initial + 1;
  assert not exists(select from v3_counter.receipts where visit_day < d);
  assert not exists(select from v3_counter.limits where hour_start < d);
  assert public.record_v3_homepage_visit(d, repeat('f',64), repeat('c',64)) = initial + 1;
  assert not exists(select from v3_counter.limits where source_hash = repeat('c',64));

  -- Simulate an exhausted previous hour for a shared address.
  update v3_counter.limits set hour_start = hour_start - interval '1 hour', accepted = 60
    where source_hash = repeat('b',64);
  assert public.record_v3_homepage_visit(d, repeat('e',64), repeat('b',64)) = initial + 2;
  assert (select accepted from v3_counter.limits where source_hash = repeat('b',64)) = 1;
  for i in 1..59 loop
    assert public.record_v3_homepage_visit(d, lpad(to_hex(i),64,'0'), repeat('b',64)) = initial + 2 + i;
  end loop;
  assert public.record_v3_homepage_visit(d, repeat('e',64), repeat('b',64)) = initial + 61;
  assert public.record_v3_homepage_visit(d, repeat('d',64), repeat('b',64)) is null;
  assert not exists (select from v3_counter.receipts where browser_hash = repeat('d',64));
  assert public.record_v3_homepage_visit(d, repeat('d',64), repeat('a',64)) = initial + 62;
  assert (select count from public.v3_homepage_total) = initial + 62;
  begin
    perform public.record_v3_homepage_visit(d-1, repeat('a',64), repeat('b',64));
    raise exception 'Stale day accepted' using errcode = '22023';
  exception when raise_exception then
    assert sqlerrm = 'Invalid visit';
  end;
  begin
    perform public.record_v3_homepage_visit(d, 'bad', repeat('b',64));
    raise exception 'Bad digest accepted' using errcode = '22023';
  exception when raise_exception then
    assert sqlerrm = 'Invalid visit';
  end;
end $$;
rollback;
