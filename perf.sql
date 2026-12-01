-- Run once in Supabase SQL Editor. Speeds up queries, makes stock safe when many people order at once,
-- and adds the editable site texts.
create index if not exists products_list_idx on products (active, is_future, created_at desc);
create index if not exists products_cat_idx on products (category);
create index if not exists products_best_idx on products (is_best_seller) where is_best_seller;
create index if not exists orders_user_idx on orders (user_id, created_at desc);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_status_idx on orders (status);
create index if not exists items_order_idx on order_items (order_id);

create or replace function take_stock(pid uuid, q int) returns boolean language plpgsql security definer as $$
declare n int;
begin
  update products set stock = stock - q where id = pid and stock >= q;
  get diagnostics n = row_count;
  return n > 0;
end $$;
create or replace function return_stock(pid uuid, q int) returns void language sql security definer as $$
  update products set stock = stock + q where id = pid $$;
revoke execute on function take_stock(uuid, int), return_stock(uuid, int) from public, anon, authenticated;
grant execute on function take_stock(uuid, int), return_stock(uuid, int) to service_role;

create table if not exists site_settings (key text primary key, value text);
alter table site_settings enable row level security;
drop policy if exists "read settings" on site_settings;
create policy "read settings" on site_settings for select using (true);
grant select on site_settings to anon, authenticated;
grant all on site_settings to service_role;
