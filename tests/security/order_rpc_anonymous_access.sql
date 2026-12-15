-- Read-only regression: run against the target database as a privileged test runner.
DO $$
DECLARE n integer; exposed integer;
BEGIN
 SELECT count(DISTINCT p.proname), count(*) FILTER (WHERE has_function_privilege('anon',p.oid,'EXECUTE')) INTO n, exposed
 FROM pg_proc p JOIN pg_namespace s ON s.oid=p.pronamespace
 WHERE s.nspname='public' AND p.proname IN ('qb_admin_order_action','qb_edit_order_item','qb_packing_orders','qb_place_cod');
 IF n <> 4 OR exposed <> 0 THEN
  RAISE EXCEPTION 'Order RPC anonymous access regression: expected four names and no exposed overloads';
 END IF;
END $$;
