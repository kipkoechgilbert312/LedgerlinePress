-- Mini-shops + local deals/coupons
-- Verified sellers, listing fees, categories, order splits, ads on pages

alter table site_settings add column if not exists market_enabled boolean not null default true;
alter table site_settings add column if not exists market_require_verified boolean not null default true;
alter table site_settings add column if not exists market_listing_fee_mode text not null default 'plan'; -- plan | percent | both
alter table site_settings add column if not exists market_listing_percent_bps int not null default 0; -- fee on list price when mode percent/both
alter table site_settings add column if not exists market_sale_fee_bps int not null default 1000; -- 10% of each sale
alter table site_settings add column if not exists market_deal_placement_enabled boolean not null default true;
alter table site_settings add column if not exists market_ads_enabled boolean not null default true;
alter table site_settings add column if not exists market_page_title text not null default 'Market';
alter table site_settings add column if not exists market_page_subtitle text not null default 'Shop local. Verified sellers. Secure checkout.';

-- Seller verification
alter table profiles add column if not exists market_verified boolean not null default false;
alter table profiles add column if not exists market_verified_at timestamptz;
alter table profiles add column if not exists market_banned boolean not null default false;
alter table profiles add column if not exists market_pay_method text not null default 'mpesa';
alter table profiles add column if not exists market_pay_phone text not null default '';
alter table profiles add column if not exists market_pay_till text not null default '';
alter table profiles add column if not exists market_pay_bank text not null default '';
alter table profiles add column if not exists market_pay_account text not null default '';
alter table profiles add column if not exists market_shop_name text not null default '';
alter table profiles add column if not exists market_shop_bio text not null default '';

create table if not exists market_verification_requests (
  id text primary key,
  user_id text not null,
  full_name text not null default '',
  id_document_url text not null default '',
  business_name text not null default '',
  proof_note text not null default '',
  status text not null default 'pending',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default ''
);

-- Categories (electronics, fashion, etc.)
create table if not exists market_categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  icon text not null default '📦',
  parent_id text not null default '',
  sort_order int not null default 100,
  active boolean not null default true
);

insert into market_categories (id, name, slug, icon, sort_order) values
  ('mc_electronics', 'Electronics', 'electronics', '📱', 10),
  ('mc_phones', 'Phones & Tablets', 'phones-tablets', '📲', 11),
  ('mc_computers', 'Computers', 'computers', '💻', 12),
  ('mc_fashion', 'Fashion', 'fashion', '👗', 20),
  ('mc_home', 'Home & Living', 'home-living', '🏠', 30),
  ('mc_beauty', 'Beauty & Health', 'beauty-health', '💄', 40),
  ('mc_food', 'Food & Groceries', 'food-groceries', '🛒', 50),
  ('mc_auto', 'Auto & Parts', 'auto-parts', '🚗', 60),
  ('mc_services', 'Local Services', 'services', '🔧', 70),
  ('mc_kids', 'Kids & Baby', 'kids-baby', '🧸', 80),
  ('mc_sports', 'Sports & Outdoors', 'sports', '⚽', 90),
  ('mc_other', 'Other', 'other', '📦', 100)
on conflict (id) do nothing;

-- Listing fee plans (weekly / monthly)
create table if not exists market_listing_plans (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  max_active_listings int not null default 10, -- 0 = unlimited
  featured_slots int not null default 0,
  active boolean not null default true,
  sort_order int not null default 100
);

insert into market_listing_plans (id, name, description, price_cents, duration_days, max_active_listings, featured_slots, sort_order) values
  ('mlp_weekly', 'Weekly seller', 'List for 7 days · up to 5 active items', 30000, 7, 5, 0, 10),
  ('mlp_monthly', 'Monthly seller', 'List for 30 days · up to 25 active items', 100000, 30, 25, 1, 20),
  ('mlp_pro', 'Pro shop', '90 days · unlimited listings · 3 featured', 250000, 90, 0, 3, 30)
on conflict (id) do nothing;

create table if not exists market_seller_subs (
  id text primary key,
  user_id text not null,
  plan_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_method text not null default '',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

alter table profiles add column if not exists market_sub_until timestamptz;
alter table profiles add column if not exists market_plan_id text not null default '';

-- Product listings (mini-shop items)
create table if not exists market_listings (
  id text primary key,
  seller_id text not null,
  category_id text not null default 'mc_other',
  title text not null,
  slug text not null unique,
  description text not null default '',
  condition text not null default 'new', -- new | used | refurbished
  price_cents int not null default 0,
  currency text not null default 'KES',
  quantity int not null default 1,
  images_json text not null default '[]',
  location_name text not null default '',
  status text not null default 'draft', -- draft | pending | active | sold | removed
  is_featured boolean not null default false,
  featured_until timestamptz,
  views int not null default 0,
  sales_count int not null default 0,
  listing_fee_paid_cents int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists market_listings_status_idx on market_listings (status, created_at desc);
create index if not exists market_listings_cat_idx on market_listings (category_id, status);
create index if not exists market_listings_seller_idx on market_listings (seller_id);

-- Orders (buyer pays platform; net to seller after fee)
create table if not exists market_orders (
  id text primary key,
  listing_id text not null,
  seller_id text not null,
  buyer_id text not null,
  quantity int not null default 1,
  gross_cents int not null default 0,
  platform_fee_cents int not null default 0,
  net_to_seller_cents int not null default 0,
  currency text not null default 'KES',
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending', -- pending | paid | fulfilled | cancelled | refunded
  buyer_note text not null default '',
  seller_payout_status text not null default 'pending', -- pending | credited | external
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists market_orders_seller_idx on market_orders (seller_id, created_at desc);
create index if not exists market_orders_buyer_idx on market_orders (buyer_id, created_at desc);

-- Local deals / coupons
create table if not exists market_deal_packages (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 14,
  placement text not null default 'market', -- market | homepage | both
  active boolean not null default true,
  sort_order int not null default 100
);

insert into market_deal_packages (id, name, description, price_cents, duration_days, placement, sort_order) values
  ('mdp_basic', 'Deal placement', 'Show on Market deals strip for 14 days', 150000, 14, 'market', 10),
  ('mdp_home', 'Homepage + Market', 'Homepage strip + Market for 14 days', 350000, 14, 'both', 20),
  ('mdp_month', 'Featured month', 'Both placements for 30 days', 600000, 30, 'both', 30)
on conflict (id) do nothing;

create table if not exists market_deals (
  id text primary key,
  merchant_id text not null,
  title text not null,
  slug text not null unique,
  description text not null default '',
  terms text not null default '',
  image_url text not null default '',
  original_price_cents int not null default 0,
  deal_price_cents int not null default 0,
  currency text not null default 'KES',
  coupon_code text not null default '',
  max_redemptions int not null default 0, -- 0 unlimited
  redemptions int not null default 0,
  package_id text not null default '',
  placement_fee_cents int not null default 0,
  redemption_fee_bps int not null default 1000, -- platform cut of each redemption
  status text not null default 'draft', -- draft | pending_payment | active | expired | removed
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists market_deal_redemptions (
  id text primary key,
  deal_id text not null,
  user_id text not null,
  amount_cents int not null default 0,
  platform_fee_cents int not null default 0,
  net_to_merchant_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
