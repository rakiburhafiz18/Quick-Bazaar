-- Run against migrated staging database; no orders or customer data written.
begin;
do $test$
begin
  if has_table_privilege('anon','public.orders','INSERT') or has_table_privilege('authenticated','public.orders','INSERT') then
    raise exception 'Direct orders INSERT grant remains';
  end if;
  if has_table_privilege('anon','public.customer_orders','INSERT') or has_table_privilege('authenticated','public.customer_orders','INSERT') then
    raise exception 'Direct customer_orders INSERT grant remains';
  end if;
  if not has_function_privilege('authenticated','public.qb_place_cod(uuid,jsonb,uuid)','EXECUTE') then
    raise exception 'Authenticated checkout RPC unavailable';
  end if;
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='qb_private' and p.proname='place_cod' and p.prosecdef and pg_get_userbyid(p.proowner)='postgres') then
    raise exception 'Trusted checkout implementation missing';
  end if;
end
$test$;
rollback;
