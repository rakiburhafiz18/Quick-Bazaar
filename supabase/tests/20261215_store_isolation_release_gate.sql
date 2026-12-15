-- Read-only release gate; no customer records or mutations.
-- Necessary schema prerequisites, not proof of RLS isolation.
DO $$
BEGIN
 IF to_regclass('public.stores') IS NULL THEN
  RAISE EXCEPTION 'Release blocked: public.stores missing';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='orders' AND column_name='store_id') THEN
  RAISE EXCEPTION 'Release blocked: orders.store_id missing';
 END IF;
END $$;
