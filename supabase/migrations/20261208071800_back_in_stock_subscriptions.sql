-- Staged migration: customer-owned back-in-stock subscriptions.
-- No notification delivery is implied; worker integration is separate.
begin;
create table public.back_in_stock_subscriptions (
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id bigint not null references public.products(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(user_id, product_id)
);
alter table public.back_in_stock_subscriptions enable row level security;
revoke all on public.back_in_stock_subscriptions from anon, authenticated;
grant select, delete on public.back_in_stock_subscriptions to authenticated;
grant insert (user_id, product_id) on public.back_in_stock_subscriptions to authenticated;
create policy subscription_read on public.back_in_stock_subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy subscription_add on public.back_in_stock_subscriptions for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.products p where p.id = product_id and p.is_active and p.stock <= 0));
create policy subscription_remove on public.back_in_stock_subscriptions for delete to authenticated using (user_id = (select auth.uid()));
commit;
