-- Staged migration: apply only after isolated checkout and panel compatibility tests.
-- Trusted checkout must use a server-side service role, never a browser key.
BEGIN;
REVOKE INSERT ON TABLE public.orders, public.customer_orders FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Public can create COD customer orders" ON public.customer_orders;
DROP POLICY IF EXISTS "Allow COD order creation" ON public.orders;
DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
DO $$
DECLARE t text; r text;
BEGIN
  FOREACH t IN ARRAY ARRAY['public.orders','public.customer_orders'] LOOP
    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      IF has_table_privilege(r,t,'INSERT') OR has_any_column_privilege(r,t,'INSERT') THEN
        RAISE EXCEPTION 'Direct order insert privilege remains for % on %',r,t;
      END IF;
    END LOOP;
    IF NOT has_table_privilege('service_role',t,'INSERT') THEN
      RAISE EXCEPTION 'Trusted checkout insert privilege missing on %',t;
    END IF;
  END LOOP;
END $$;
COMMIT;
