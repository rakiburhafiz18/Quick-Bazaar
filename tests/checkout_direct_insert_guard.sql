-- Run against the target database; no customer rows are created.
DO $$
DECLARE t text; r text;
BEGIN
  FOREACH t IN ARRAY ARRAY['public.orders','public.customer_orders'] LOOP
    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      IF has_table_privilege(r,t,'INSERT') OR has_any_column_privilege(r,t,'INSERT') THEN
        RAISE EXCEPTION 'Direct checkout INSERT granted: % on %',r,t;
      END IF;
    END LOOP;
  END LOOP;
END $$;
