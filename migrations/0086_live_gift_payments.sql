-- TikTok-style gifts: real-money price + payment checkout (wallet / points / M-Pesa etc.)

alter table live_gift_catalog add column if not exists price_cents int not null default 0;
alter table live_gift_catalog add column if not exists sort_order int not null default 100;
alter table live_gift_catalog add column if not exists category text not null default 'flowers';
  -- flowers | hearts | luxury | fun | custom

-- Seed richer TikTok-like catalog (idempotent by id)
insert into live_gift_catalog (id, name, icon, points_cost, host_points, price_cents, category, sort_order, active) values
  ('rose', 'Rose', '🌹', 10, 5, 50, 'flowers', 10, true),
  ('bouquet', 'Bouquet', '💐', 50, 25, 200, 'flowers', 20, true),
  ('sunflower', 'Sunflower', '🌻', 30, 15, 100, 'flowers', 25, true),
  ('heart', 'Heart', '❤️', 20, 10, 80, 'hearts', 30, true),
  ('sparkle', 'Sparkle', '✨', 40, 20, 150, 'fun', 40, true),
  ('fire', 'Fire', '🔥', 80, 40, 300, 'fun', 50, true),
  ('diamond', 'Diamond', '💎', 200, 100, 1000, 'luxury', 60, true),
  ('crown', 'Crown', '👑', 500, 250, 2500, 'luxury', 70, true),
  ('rocket', 'Rocket', '🚀', 1000, 500, 5000, 'luxury', 80, true),
  ('lion', 'Lion', '🦁', 2000, 1000, 10000, 'luxury', 90, true)
on conflict (id) do update set
  name = excluded.name,
  icon = excluded.icon,
  points_cost = excluded.points_cost,
  host_points = excluded.host_points,
  price_cents = excluded.price_cents,
  category = excluded.category,
  sort_order = excluded.sort_order,
  active = true;

-- Gift payment orders (pending until paid)
create table if not exists live_gift_orders (
  id text primary key,
  post_id text not null,
  from_user_id text not null,
  to_user_id text not null, -- host or another guest
  gift_id text not null,
  quantity int not null default 1,
  points_cost int not null default 0,
  price_cents int not null default 0,
  pay_method text not null default 'points', -- points | wallet | mpesa | paypal | other
  pay_phone text not null default '',
  status text not null default 'pending', -- pending | paid | failed | cancelled
  stk_checkout_id text not null default '',
  payment_ref text not null default '',
  gift_sent_id text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists live_gift_orders_from_idx on live_gift_orders (from_user_id, created_at desc);
create index if not exists live_gift_orders_post_idx on live_gift_orders (post_id, created_at desc);
create index if not exists live_gift_orders_status_idx on live_gift_orders (status, created_at desc);

-- Allow gifts to any user on the live (not only host)
alter table live_gifts_sent add column if not exists to_user_id text not null default '';
update live_gifts_sent set to_user_id = to_host_id where to_user_id = '' and to_host_id is not null;
