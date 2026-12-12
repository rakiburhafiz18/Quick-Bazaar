-- Staged expand-only migration; do not apply until checkout and RLS cutover reviewed.
begin;
alter table public.orders add column if not exists store_id uuid references public.qb_stores(id);
alter table public.delivery_cash_deposits add column if not exists store_id uuid references public.qb_stores(id);
create index if not exists qb_orders_store_status_created_idx on public.orders(store_id,status,created_at);
create index if not exists qb_deposits_store_rider_created_idx on public.delivery_cash_deposits(store_id,delivery_id,created_at);
-- Deliberately leave historical rows unassigned: no inferred financial ownership.
-- No default store, no new grants, no changes to existing policies.
commit;
