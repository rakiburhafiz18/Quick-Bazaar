-- Enforce existing outstanding cash rule on inserts and all new COD assignments.
-- Preserve in-progress deliveries; threshold is strictly greater than INR 2000.
CREATE OR REPLACE FUNCTION qb_private.cash_guard()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE must_check boolean := false;
BEGIN
 IF NEW.delivery_boy_id IS NULL OR NEW.payment_method IS DISTINCT FROM 'COD' THEN RETURN NEW; END IF;
 IF TG_OP = 'INSERT' THEN must_check := true;
 ELSE
 must_check := NEW.delivery_boy_id IS DISTINCT FROM OLD.delivery_boy_id
 OR NEW.payment_method IS DISTINCT FROM OLD.payment_method
 OR (OLD.status = 'confirmed' AND NEW.status = 'preparing');
 END IF;
 IF must_check THEN
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(NEW.delivery_boy_id::text,42));
 IF qb_private.cash_balance(NEW.delivery_boy_id) > 2000 THEN
 RAISE EXCEPTION 'COD blocked: deposit outstanding cash first';
 END IF;
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER qb_cash_guard ON public.orders;
CREATE TRIGGER qb_cash_guard BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION qb_private.cash_guard();
