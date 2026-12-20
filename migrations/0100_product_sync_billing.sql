-- Paid product-sync: plans, subscriptions, admin toggles

alter table site_settings add column if not exists product_sync_billing_enabled boolean not null default true;
alter table site_settings add column if not exists product_sync_free_products int not null default 10;
alter table site_settings add column if not exists product_sync_free_sources int not null default 1;
alter table site_settings add column if not exists product_placement_fee_cents int not null default 50000; -- pay to place on an article
alter table site_settings add column if not exists product_auto_match_requires_plan boolean not null default true;

create table if not exists product_sync_plans (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  max_sources int not null default 1,
  max_products int not null default 100,
  allow_shopify boolean not null default false,
  allow_woocommerce boolean not null default false,
  allow_xml boolean not null default true,
  allow_auto_match boolean not null default false,
  allow_analytics boolean not null default true,
  max_placements_per_month int not null default 5, -- 0 = unlimited
  active boolean not null default true,
  sort_order int not null default 100
);

insert into product_sync_plans (
  id, name, description, price_cents, duration_days, max_sources, max_products,
  allow_shopify, allow_woocommerce, allow_xml, allow_auto_match, max_placements_per_month, sort_order
) values
  ('psp_starter', 'Starter', 'CSV + manual, up to 50 products, 5 placements / month', 150000, 30, 1, 50, false, false, false, false, 5, 10),
  ('psp_growth', 'Growth', 'XML feeds + auto-match, 500 products, 30 placements', 450000, 30, 3, 500, false, false, true, true, 30, 20),
  ('psp_business', 'Business', 'Shopify + WooCommerce + full analytics, unlimited products', 1200000, 30, 10, 0, true, true, true, true, 0, 30)
on conflict (id) do nothing;

create table if not exists product_sync_subscriptions (
  id text primary key,
  user_id text not null,
  plan_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | expired | cancelled
  payment_method text not null default '',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  placements_used int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists product_sync_subs_user_idx on product_sync_subscriptions (user_id, ends_at desc);

create table if not exists product_placement_orders (
  id text primary key,
  user_id text not null,
  article_id text not null,
  product_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_method text not null default '',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

alter table profiles add column if not exists product_sync_plan_id text not null default '';
alter table profiles add column if not exists product_sync_until timestamptz;
