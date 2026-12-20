-- ============================================================
-- 0108 Service discounts, coupon codes, trials & free offers
-- Admin offers % or fixed discounts with period; strikethrough UI;
-- coupon codes; trial period; free access for selected services
-- ============================================================

-- Catalog of sellable services (maps to feature_key / product)
create table if not exists service_offers_catalog (
  service_key text primary key,
  label text not null,
  description text not null default '',
  base_price_cents int not null default 0,
  currency text not null default 'KES',
  requires_deposit boolean not null default false,
  is_premium boolean not null default false,
  enabled boolean not null default true,
  sort_order int not null default 100
);

insert into service_offers_catalog (service_key, label, description, base_price_cents, requires_deposit, is_premium, sort_order) values
  ('premium', 'Premium membership', 'Ad-light premium plan', 49900, false, true, 10),
  ('courses', 'Courses', 'Paid course enrollment', 0, true, true, 20),
  ('newsletter', 'Newsletter plan', 'Paid newsletter tier', 49900, false, true, 30),
  ('events', 'Event tickets', 'Paid event entry', 0, true, false, 40),
  ('classified_bump', 'Classified bump', 'Bump listing to top', 5000, false, false, 50),
  ('promoted_post', 'Promoted post', '24h post boost', 10000, false, false, 60),
  ('news_alerts', 'News alerts', 'SMS/WhatsApp plans', 5000, false, true, 70),
  ('lead_credits', 'Lead credits', 'Lead pack purchase', 15000, true, true, 80),
  ('jobseeker_boost', 'Jobseeker boost', 'Profile visibility', 15000, false, true, 90),
  ('live_pin', 'Live pin/banner', 'Pin on live stream', 3000, false, false, 100),
  ('daily_quiz', 'Daily quiz entry', 'Quiz pot entry fee', 2000, false, false, 110),
  ('ads', 'Self-serve advertising', 'Ad campaign packages', 0, true, true, 120),
  ('employer_branding', 'Employer branding', 'Jobs board branding packs', 0, true, true, 130),
  ('saved_search_alerts', 'Search alerts', 'Saved search notifications', 3000, false, true, 140),
  ('tips', 'Article tips', 'Tip authors', 0, false, false, 150)
on conflict (service_key) do nothing;

-- Time-bound discounts (admin-selected service + period)
create table if not exists service_discounts (
  id text primary key default gen_random_uuid()::text,
  service_key text not null,
  name text not null default '',
  discount_type text not null default 'percent', -- percent | fixed | free
  discount_value int not null default 0, -- percent 1-100 OR fixed cents OR 0 if free
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  active boolean not null default true,
  stack_with_coupon boolean not null default false,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_discounts_service_idx on service_discounts (service_key, active, starts_at, ends_at);

-- Coupon codes (admin issues for any service or all)
create table if not exists service_coupons (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  service_key text not null default '', -- empty = any catalog service
  name text not null default '',
  discount_type text not null default 'percent', -- percent | fixed | free
  discount_value int not null default 0,
  max_uses int not null default 0, -- 0 = unlimited
  used_count int not null default 0,
  per_user_limit int not null default 1,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  active boolean not null default true,
  min_order_cents int not null default 0,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists service_coupons_code_idx on service_coupons (code) where active = true;

create table if not exists service_coupon_redemptions (
  id text primary key default gen_random_uuid()::text,
  coupon_id text not null references service_coupons(id) on delete cascade,
  user_id text not null,
  service_key text not null default '',
  order_id text not null default '',
  amount_before_cents int not null default 0,
  amount_after_cents int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists service_coupon_redemptions_user_idx on service_coupon_redemptions (coupon_id, user_id);

-- Trial offers (try before pay)
create table if not exists service_trials (
  id text primary key default gen_random_uuid()::text,
  service_key text not null,
  name text not null default '',
  trial_days int not null default 7,
  active boolean not null default true,
  starts_at timestamptz not null default now(),
  ends_at timestamptz, -- window when users may start a trial
  max_starts int not null default 0, -- 0 unlimited
  started_count int not null default 0,
  require_registration boolean not null default true,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists service_trials_service_idx on service_trials (service_key, active);

create table if not exists service_trial_starts (
  id text primary key default gen_random_uuid()::text,
  trial_id text not null references service_trials(id) on delete cascade,
  service_key text not null,
  user_id text not null,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  status text not null default 'active', -- active | expired | converted | cancelled
  unique (trial_id, user_id)
);

-- Free grants (admin gives free access)
create table if not exists service_free_grants (
  id text primary key default gen_random_uuid()::text,
  service_key text not null,
  user_id text not null default '', -- empty = sitewide free for service while active
  name text not null default '',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  active boolean not null default true,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists service_free_grants_idx on service_free_grants (service_key, active, user_id);

-- Pricing audit log
create table if not exists service_price_quotes (
  id text primary key default gen_random_uuid()::text,
  service_key text not null,
  user_id text not null default '',
  coupon_code text not null default '',
  base_cents int not null default 0,
  discount_cents int not null default 0,
  final_cents int not null default 0,
  discount_label text not null default '',
  is_free boolean not null default false,
  is_trial boolean not null default false,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
