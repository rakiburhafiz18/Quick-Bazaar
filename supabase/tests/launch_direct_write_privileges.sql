-- Read-only regression test; run against a migrated test database.
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF has_table_privilege(r,'public.orders','INSERT') OR has_any_column_privilege(r,'public.orders','INSERT') OR has_table_privilege(r,'public.orders','UPDATE') OR has_any_column_privilege(r,'public.orders','UPDATE') THEN
      RAISE EXCEPTION 'Direct order write granted to %', r;
    END IF;
    IF has_column_privilege(r,'public.profiles','role','UPDATE') OR has_column_privilege(r,'public.profiles','role','INSERT') THEN
      RAISE EXCEPTION 'Direct profile role write granted to %', r;
    END IF;
  END LOOP;
END $$;
