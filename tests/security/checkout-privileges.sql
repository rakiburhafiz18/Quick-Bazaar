-- Read-only launch gate; run against the intended Supabase database.
-- No customer rows are read or modified.
BEGIN READ ONLY;
DO $$
BEGIN
  IF has_column_privilege('authenticated','public.profiles','role','UPDATE') THEN
    RAISE EXCEPTION 'Authenticated users can update profile roles';
  END IF;
  IF has_column_privilege('anon','public.orders','total','INSERT') OR has_column_privilege('authenticated','public.orders','total','INSERT') THEN
    RAISE EXCEPTION 'Client can directly insert order totals';
  END IF;
  IF has_table_privilege('anon','public.customer_orders','INSERT') THEN
    RAISE EXCEPTION 'Anonymous direct legacy checkout insert enabled';
  END IF;
END $$;
ROLLBACK;
