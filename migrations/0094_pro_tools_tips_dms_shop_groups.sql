-- Freelancer invoices, article tip jars, paid DMs, badges/shop, paid groups
-- All money paths subject to site-wide platform fee (marketplace_fee_bps)

alter table site_settings add column if not exists marketplace_fee_enabled boolean not null default true;
alter table site_settings add column if not exists marketplace_fee_bps int not null default 1000; -- 10% on sales/ads/tips received
alter table site_settings add column if not exists invoice_tool_enabled boolean not null default true;
alter table site_settings add column if not exists article_tips_enabled boolean not null default true;
alter table site_settings add column if not exists paid_dms_enabled boolean not null default true;
alter table site_settings add column if not exists virtual_shop_enabled boolean not null default true;
alter table site_settings add column if not exists paid_groups_enabled boolean not null default true;

-- ── Freelancer invoice tool (subscription) ───────────────────────
create table if not exists freelancer_invoice_plans (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  max_invoices_per_month int not null default 20, -- 0 = unlimited
  active boolean not null default true,
  sort_order int not null default 100
);
insert into freelancer_invoice_plans (id, name, description, price_cents, duration_days, max_invoices_per_month, sort_order) values
  ('inv_starter', 'Invoice Starter', 'Up to 20 invoices / month', 50000, 30, 20, 10),
  ('inv_pro', 'Invoice Pro', 'Unlimited invoices + branding', 150000, 30, 0, 20),
  ('inv_pro_90', 'Invoice Pro 90 days', 'Quarterly Pro', 400000, 90, 0, 30)
on conflict (id) do nothing;

create table if not exists freelancer_invoice_subs (
  id text primary key,
  user_id text not null,
  plan_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_method text not null default '',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  invoices_used int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists freelancer_invoices (
  id text primary key,
  user_id text not null,
  number text not null default '',
  client_name text not null default '',
  client_email text not null default '',
  client_phone text not null default '',
  line_items_json text not null default '[]',
  subtotal_cents int not null default 0,
  tax_cents int not null default 0,
  total_cents int not null default 0,
  currency text not null default 'KES',
  notes text not null default '',
  status text not null default 'draft', -- draft | sent | paid | void
  due_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists freelancer_invoices_user_idx on freelancer_invoices (user_id, created_at desc);

alter table profiles add column if not exists invoice_sub_until timestamptz;
alter table profiles add column if not exists invoice_plan_id text not null default '';

-- ── Article tip jars ─────────────────────────────────────────────
alter table profiles add column if not exists tips_enabled boolean not null default true;
alter table profiles add column if not exists tip_min_cents int not null default 5000; -- 50 KES

create table if not exists article_tips (
  id text primary key,
  article_id text not null default '',
  author_id text not null,
  from_user_id text not null default '',
  amount_cents int not null,
  platform_fee_cents int not null default 0,
  net_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending', -- pending | paid | failed
  message text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists article_tips_author_idx on article_tips (author_id, created_at desc);
create index if not exists article_tips_article_idx on article_tips (article_id);

-- ── Paid DMs ─────────────────────────────────────────────────────
alter table profiles add column if not exists paid_dm_enabled boolean not null default false;
alter table profiles add column if not exists paid_dm_price_cents int not null default 10000; -- 100 KES to unlock messaging

create table if not exists paid_dm_unlocks (
  id text primary key,
  from_user_id text not null,
  to_user_id text not null,
  amount_cents int not null,
  platform_fee_cents int not null default 0,
  net_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create unique index if not exists paid_dm_unlocks_pair_uidx
  on paid_dm_unlocks (from_user_id, to_user_id) where status = 'paid';

-- ── Badges & virtual goods shop ──────────────────────────────────
create table if not exists virtual_goods (
  id text primary key,
  kind text not null default 'badge', -- badge | flair | frame | gift | other
  name text not null,
  description text not null default '',
  icon text not null default '⭐',
  image_url text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  active boolean not null default true,
  sort_order int not null default 100
);
insert into virtual_goods (id, kind, name, description, icon, price_cents, sort_order) values
  ('badge_verified_fan', 'badge', 'Verified Fan', 'Show support on your profile', '🏅', 5000, 10),
  ('badge_early_supporter', 'badge', 'Early Supporter', 'Founding community badge', '🌟', 10000, 20),
  ('flair_claret', 'flair', 'Claret Name', 'Name highlight in claret', '🔴', 3000, 30),
  ('frame_gold', 'frame', 'Gold Frame', 'Gold avatar frame', '🖼️', 15000, 40),
  ('gift_rose', 'gift', 'Rose', 'Send a rose (catalog)', '🌹', 2000, 50),
  ('gift_trophy', 'gift', 'Trophy', 'Celebrate a win', '🏆', 25000, 60)
on conflict (id) do nothing;

create table if not exists virtual_goods_orders (
  id text primary key,
  user_id text not null,
  good_id text not null,
  amount_cents int not null,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists user_inventory (
  user_id text not null,
  good_id text not null,
  qty int not null default 1,
  equipped boolean not null default false,
  acquired_at timestamptz not null default now(),
  primary key (user_id, good_id)
);

-- ── Paid groups / clubs ──────────────────────────────────────────
alter table social_groups add column if not exists is_paid boolean not null default false;
alter table social_groups add column if not exists price_cents int not null default 0;
alter table social_groups add column if not exists currency text not null default 'KES';
alter table social_groups add column if not exists billing_period text not null default 'month'; -- month | once

create table if not exists paid_group_memberships (
  id text primary key,
  group_id text not null,
  user_id text not null,
  amount_cents int not null,
  platform_fee_cents int not null default 0,
  net_to_owner_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists paid_group_memberships_active_uidx
  on paid_group_memberships (group_id, user_id) where status = 'active';
