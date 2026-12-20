-- ============================================================
-- 0055 Admin & self-serve house ads + M-Pesa STK service prompts
-- ============================================================

-- House / self-serve ad creatives (Google-like display)
create table if not exists house_ads (
  id text primary key default gen_random_uuid()::text,
  title text not null default '',
  body text not null default '',
  image_url text not null default '',
  link_url text not null default '', -- internal path or https://
  link_external boolean not null default true,
  blink boolean not null default false, -- attractive blink animation
  cta_label text not null default 'Learn more',
  advertiser_name text not null default '',
  advertiser_user_id text not null default '', -- empty = admin/house
  status text not null default 'pending', -- pending | live | paused | rejected | expired
  is_premium boolean not null default false,
  is_free boolean not null default false,
  price_cents int not null default 0,
  currency text not null default 'KES',
  placements text not null default '[]', -- JSON array: home,story,rail,classifieds,courses,...
  start_at timestamptz,
  end_at timestamptz,
  impressions int not null default 0,
  clicks int not null default 0,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists house_ads_status_idx on house_ads (status, is_premium);

-- Ad packages admin sells (self-serve buy)
create table if not exists ad_packages (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  duration_days int not null default 7,
  placements text not null default '["home","story"]',
  premium boolean not null default false,
  enabled boolean not null default true,
  sort_order int not null default 100
);

insert into ad_packages (id, name, description, price_cents, duration_days, placements, premium, sort_order) values
  ('ap_free', 'Free listing', 'Basic placement when approved. Limited impressions.', 0, 3, '["home"]', false, 10),
  ('ap_week', 'Weekly boost', 'Home + story + rail for 7 days.', 150000, 7, '["home","story","rail"]', true, 20),
  ('ap_month', 'Monthly premium', 'All major slots for 30 days.', 450000, 30, '["home","story","rail","classifieds","courses","community"]', true, 30)
on conflict (id) do nothing;

-- Ad orders / payments
create table if not exists ad_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  package_id text not null default '',
  house_ad_id text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  payment_method text not null default '',
  payment_ref text not null default '',
  phone text not null default '',
  status text not null default 'pending', -- pending | awaiting_stk | paid | failed | cancelled
  checkout_request_id text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Generic STK payment intents for any enabled feature/service
create table if not exists stk_payment_intents (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  feature_key text not null, -- courses | classifieds | ads | newsletter | tips | author_verify | jobs | events | directory
  ref_id text not null default '', -- course id, ad order id, etc.
  amount_cents int not null default 0,
  phone text not null default '',
  account_ref text not null default '',
  description text not null default '',
  checkout_request_id text not null default '',
  merchant_request_id text not null default '',
  status text not null default 'pending', -- pending | prompted | paid | failed | cancelled
  raw_callback text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists stk_intents_checkout_idx on stk_payment_intents (checkout_request_id);
create index if not exists stk_intents_feature_idx on stk_payment_intents (feature_key, status);

-- Which features allow M-Pesa STK prompt (admin)
create table if not exists feature_stk_enabled (
  feature_key text primary key,
  enabled boolean not null default false,
  min_cents int not null default 100,
  label text not null default ''
);

insert into feature_stk_enabled (feature_key, enabled, min_cents, label) values
  ('courses', true, 100, 'Course enrollment'),
  ('classifieds', true, 100, 'Classified boost'),
  ('ads', true, 100, 'Advertise with us'),
  ('newsletter', true, 100, 'Newsletter plan'),
  ('directory', true, 100, 'Directory listing'),
  ('tips', true, 100, 'Tip an author'),
  ('author_verify', true, 100, 'Review prioritization'),
  ('events', true, 100, 'Event tickets'),
  ('jobs', true, 100, 'Featured job')
on conflict (feature_key) do nothing;

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values ('ads', 'Advertise', 'Promote with image ads on Ledgerline. Free or paid packages.', true, true, true, true, true, 55, '📢', '/advertise', 'ads')
on conflict (key) do nothing;

insert into feature_terms (feature_key, title, summary, body_md) values
('ads', 'How advertising works', 'Create an ad with image and link. Free or premium packages. Pay via M-Pesa prompt when enabled.',
E'## Advertise on Ledgerline\n\n1. Choose a package (free or paid).\n2. Upload headline, image, and link (internal page or external URL).\n3. Optional blink animation for attention.\n4. Free ads need admin approval.\n5. Paid ads: enter your M-Pesa number and confirm the STK prompt on your phone.\n6. Ads appear in slots chosen by the package (home, stories, courses, etc.) and look like labeled advertisements.\n\nAdmin can create house ads anytime and place them on any page. Admin enables or disables M-Pesa prompts per service.')
on conflict (feature_key) do nothing;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order)
values ('nav_advertise', 'Advertise', '/advertise', 'top', 'ads', true, 45),
       ('ft_advertise', 'Advertise', '/advertise', 'footer', 'ads', true, 45)
on conflict (id) do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('advertise', true, 'Advertise page')
on conflict (page_key) do nothing;
