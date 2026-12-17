-- Read-only launch gate; intentionally fails until store attribution is implemented.
-- No customer records or financial balances are modified.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='delivery_cash_deposits' AND column_name='store_id' AND data_type='uuid') THEN
    RAISE EXCEPTION 'Launch gate: delivery_cash_deposits requires store_id';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint c JOIN pg_attribute a ON a.attrelid=c.conrelid AND a.attnum=ANY(c.conkey) WHERE c.conrelid='public.delivery_cash_deposits'::regclass AND c.confrelid='public.qb_stores'::regclass AND c.contype='f' AND a.attname='store_id' AND c.convalidated) THEN
    RAISE EXCEPTION 'Launch gate: validated store foreign key required';
  END IF;
END $$;
-- This gate does not establish authorization, backfill correctness or COD enforcement.
