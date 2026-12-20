-- ============================================================
-- 0110 ALL remaining daily revenue features — complete, admin-managed
-- Homepage takeover, directory verified tiers, newsletter sponsorship,
-- tender alerts, author memberships, application boost, CV upsell,
-- API licenses, data reports, prediction contests, gift catalog hardening
-- ============================================================

-- Extend daily_revenue_settings with every feature key
insert into daily_revenue_settings (feature_key, enabled, label, description, price_cents, duration_hours, extra) values
  ('homepage_takeover', true, 'Homepage daily takeover', 'Exclusive top homepage/For You placement for 24 hours.', 500000, 24,
   '{"slot":"homepage_hero","max_concurrent":1}'::jsonb),
  ('directory_verified', true, 'Verified directory listing', 'Monthly verified + ranked business directory listing.', 300000, 720,
   '{"tiers":[{"id":"basic","months":1,"price_cents":150000},{"id":"verified","months":1,"price_cents":300000},{"id":"featured","months":1,"price_cents":600000}]}'::jsonb),
  ('newsletter_sponsor', true, 'Newsletter sponsorship', 'Fixed sponsor slot in one newsletter issue.', 250000, 168,
   '{"slots_per_issue":1}'::jsonb),
  ('tender_alerts', true, 'Tender / RFP alert subscription', 'B2B filtered tender digests by SMS/email/WhatsApp.', 500000, 720,
   '{"plans":[{"id":"monthly","days":30,"price_cents":500000},{"id":"quarterly","days":90,"price_cents":1200000}]}'::jsonb),
  ('author_membership', true, 'Author membership', 'Monthly support for a favourite writer.', 50000, 720,
   '{"platform_fee_bps":1500,"min_cents":2000}'::jsonb),
  ('application_boost', true, 'Job application boost', 'Rank this application higher for the employer.', 10000, 168,
   '{"days_options":[3,7,14]}'::jsonb),
  ('cv_upsell', true, 'CV review upsell', 'Paid CV review offered after job apply.', 150000, 0,
   '{"turnaround_days":3}'::jsonb),
  ('api_license', true, 'API / white-label feed license', 'Monthly license for news API or white-label feed.', 2500000, 720,
   '{"tiers":[{"id":"starter","requests_day":1000,"price_cents":1500000},{"id":"pro","requests_day":10000,"price_cents":2500000},{"id":"enterprise","requests_day":100000,"price_cents":8000000}]}'::jsonb),
  ('data_reports', true, 'Weekly data reports', 'Paid PDF reports (jobs market, football stats, etc.).', 50000, 0,
   '{"formats":["pdf"],"subscription_monthly_cents":150000}'::jsonb),
  ('prediction_contest', true, 'Match prediction contest', 'Paid entry to live match prediction contests.', 2000, 24,
   '{"platform_fee_bps":1000,"min_entrants":3}'::jsonb),
  ('live_gifts', true, 'Live gifts / superchat', 'Virtual gifts during live streams.', 100, 0,
   '{"catalog":true}'::jsonb),
  ('affiliate_commerce', true, 'Affiliate product cards', 'Commission on product clicks/sales in articles.', 0, 0,
   '{"default_commission_bps":800}'::jsonb)
on conflict (feature_key) do update set
  label = excluded.label,
  description = excluded.description,
  updated_at = now();

-- Payment methods + STK for each
insert into feature_payment_methods (feature_key, method_code, method, enabled) values
  ('homepage_takeover','mpesa','mpesa_stk',true),('homepage_takeover','paypal','paypal',true),('homepage_takeover','wallet','wallet',true),
  ('directory_verified','mpesa','mpesa_stk',true),('directory_verified','paypal','paypal',true),('directory_verified','wallet','wallet',true),
  ('newsletter_sponsor','mpesa','mpesa_stk',true),('newsletter_sponsor','paypal','paypal',true),('newsletter_sponsor','bank','bank',true),
  ('tender_alerts','mpesa','mpesa_stk',true),('tender_alerts','paypal','paypal',true),('tender_alerts','wallet','wallet',true),
  ('author_membership','mpesa','mpesa_stk',true),('author_membership','paypal','paypal',true),('author_membership','wallet','wallet',true),
  ('application_boost','mpesa','mpesa_stk',true),('application_boost','wallet','wallet',true),
  ('cv_upsell','mpesa','mpesa_stk',true),('cv_upsell','paypal','paypal',true),('cv_upsell','wallet','wallet',true),
  ('api_license','mpesa','mpesa_stk',true),('api_license','paypal','paypal',true),('api_license','bank','bank',true),('api_license','stripe','stripe',true),
  ('data_reports','mpesa','mpesa_stk',true),('data_reports','paypal','paypal',true),('data_reports','wallet','wallet',true),
  ('prediction_contest','mpesa','mpesa_stk',true),('prediction_contest','wallet','wallet',true),
  ('live_gifts','mpesa','mpesa_stk',true),('live_gifts','wallet','wallet',true),
  ('affiliate_commerce','wallet','wallet',true)
on conflict do nothing;

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('homepage_takeover', true, 'Homepage takeover', 100),
  ('directory_verified', true, 'Directory verified', 100),
  ('newsletter_sponsor', true, 'Newsletter sponsor', 100),
  ('tender_alerts', true, 'Tender alerts', 100),
  ('author_membership', true, 'Author membership', 100),
  ('application_boost', true, 'Application boost', 100),
  ('cv_upsell', true, 'CV upsell', 100),
  ('api_license', true, 'API license', 100),
  ('data_reports', true, 'Data reports', 100),
  ('prediction_contest', true, 'Prediction contest', 100),
  ('live_gifts', true, 'Live gifts', 100)
on conflict (feature_key) do update set enabled = true;

-- Homepage / For You daily takeover
create table if not exists homepage_takeovers (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  brand_name text not null default '',
  headline text not null default '',
  body text not null default '',
  cta_label text not null default 'Learn more',
  cta_url text not null default '',
  image_url text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | scheduled | live | ended | rejected
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  auto_approve boolean not null default false,
  admin_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists homepage_takeovers_live_idx on homepage_takeovers (status, starts_at, ends_at);

-- Directory verified tiers
create table if not exists directory_subscriptions (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  listing_id text not null default '',
  tier text not null default 'verified', -- basic | verified | featured
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  auto_renew boolean not null default false,
  created_at timestamptz not null default now()
);
alter table directory_listings add column if not exists verified_until timestamptz;
alter table directory_listings add column if not exists directory_tier text not null default 'free';
alter table directory_listings add column if not exists rank_boost int not null default 0;

-- Newsletter sponsorship slots
create table if not exists newsletter_sponsorships (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  issue_id text not null default '',
  brand_name text not null default '',
  blurb text not null default '',
  logo_url text not null default '',
  cta_url text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  issue_date date,
  created_at timestamptz not null default now()
);

-- Tender alert subscriptions
create table if not exists tender_alert_subs (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  email text not null default '',
  phone text not null default '',
  categories text not null default '', -- comma tags
  plan_id text not null default 'monthly',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | expired | cancelled
  payment_ref text not null default '',
  channel text not null default 'email', -- email | sms | whatsapp
  starts_at timestamptz,
  ends_at timestamptz,
  auto_renew boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists tender_alert_subs_active_idx on tender_alert_subs (status, ends_at);

-- Author memberships (recurring support)
create table if not exists author_memberships (
  id text primary key default gen_random_uuid()::text,
  supporter_id text not null,
  author_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | cancelled | expired
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  auto_renew boolean not null default true,
  created_at timestamptz not null default now(),
  unique (supporter_id, author_id, status)
);
create index if not exists author_memberships_author_idx on author_memberships (author_id, status);

-- Job application boosts
create table if not exists application_boosts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  application_id text not null,
  job_id text not null default '',
  days int not null default 7,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  boosts_until timestamptz,
  created_at timestamptz not null default now()
);

-- CV upsell orders (post-apply)
create table if not exists cv_upsell_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  application_id text not null default '',
  job_id text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | in_progress | delivered
  payment_ref text not null default '',
  brief text not null default '',
  delivery_url text not null default '',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz
);

-- API / white-label licenses
create table if not exists api_licenses (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  org_name text not null default '',
  tier text not null default 'starter',
  api_key text not null default '',
  requests_per_day int not null default 1000,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | suspended | expired
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  auto_renew boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists api_licenses_key_idx on api_licenses (api_key) where api_key <> '';

-- Paid data reports catalog + purchases
create table if not exists data_report_products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  price_cents int not null default 50000,
  currency text not null default 'KES',
  file_url text not null default '',
  category text not null default 'general',
  active boolean not null default true,
  is_subscription boolean not null default false,
  subscription_cents int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists data_report_purchases (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  product_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  download_token text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

insert into data_report_products (id, slug, title, summary, price_cents, category) values
  ('rpt-jobs-week', 'kenya-jobs-market-weekly', 'Kenya jobs market this week', 'Hiring trends, top roles, and salary signals.', 50000, 'jobs'),
  ('rpt-football', 'football-roundup-weekly', 'Football round-up stats', 'League tables, form, and prediction accuracy.', 30000, 'sports'),
  ('rpt-tenders', 'tenders-digest-weekly', 'Tenders & RFP digest', 'Notable public tenders and deadlines.', 75000, 'business')
on conflict (slug) do nothing;

-- Prediction contests (paid entry)
create table if not exists prediction_contests (
  id text primary key default gen_random_uuid()::text,
  title text not null default '',
  match_label text not null default '',
  match_at timestamptz,
  entry_price_cents int not null default 2000,
  platform_fee_bps int not null default 1000,
  status text not null default 'open', -- open | locked | settled | cancelled
  pot_cents int not null default 0,
  entrant_count int not null default 0,
  correct_option text not null default '',
  options_json text not null default '[]',
  ends_at timestamptz,
  settled_at timestamptz,
  created_by text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists prediction_entries (
  id text primary key default gen_random_uuid()::text,
  contest_id text not null references prediction_contests(id) on delete cascade,
  user_id text not null,
  option_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | won | lost | refunded
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  unique (contest_id, user_id)
);

-- Live gift catalog (ensure)
create table if not exists live_gift_catalog (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  label text not null,
  price_cents int not null default 100,
  icon text not null default 'gift',
  sort_order int not null default 0,
  active boolean not null default true
);

-- Compatibility with the legacy live gift catalog
alter table live_gift_catalog
  add column if not exists code text,
  add column if not exists label text;

update live_gift_catalog
set
  code = coalesce(nullif(code, ''), id),
  label = coalesce(nullif(label, ''), name)
where code is null or code = '' or label is null or label = '';

create unique index if not exists live_gift_catalog_code_uidx
  on live_gift_catalog (code);

insert into live_gift_catalog
  (id, name, code, label, price_cents, icon, sort_order, points_cost, host_points, category)
values
  ('rose', 'Rose', 'rose', 'Rose', 100, '🌹', 10, 10, 5, 'flowers'),
  ('clap', 'Clap', 'clap', 'Clap', 500, '👏', 20, 50, 25, 'fun'),
  ('star', 'Star', 'star', 'Star', 1000, '⭐', 30, 100, 50, 'luxury'),
  ('fire', 'Fire', 'fire', 'Fire', 2500, '🔥', 40, 250, 125, 'fun'),
  ('crown', 'Crown', 'crown', 'Crown', 10000, '👑', 50, 1000, 500, 'luxury'),
  ('superchat', 'Superchat', 'superchat', 'Superchat', 5000, '💬', 60, 500, 250, 'chat')
on conflict (code) do nothing;

create table if not exists live_gift_orders (
  id text primary key default gen_random_uuid()::text,
  live_id text not null default '',
  from_user_id text not null,
  to_user_id text not null default '',
  gift_code text not null,
  amount_cents int not null default 0,
  message text not null default '',
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Affiliate clicks + commissions
create table if not exists affiliate_clicks (
  id text primary key default gen_random_uuid()::text,
  product_id text not null default '',
  article_id text not null default '',
  user_id text not null default '',
  url text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists affiliate_commissions (
  id text primary key default gen_random_uuid()::text,
  product_id text not null default '',
  article_id text not null default '',
  author_id text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | approved | paid
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Feature registry nav entries
insert into feature_registry (key, label, href, enabled, nav_show, footer_show, homepage_show, sort_order)
values
  ('homepage_takeover', 'Homepage takeover', '/advertise/takeover', true, false, false, false, 80),
  ('directory_verified', 'Directory', '/directory', true, true, true, true, 40),
  ('newsletter_sponsor', 'Sponsor newsletter', '/newsletter/sponsor', true, false, true, false, 85),
  ('tender_alerts', 'Tender alerts', '/tenders/alerts', true, true, true, false, 45),
  ('author_membership', 'Support writers', '/support', true, false, true, false, 55),
  ('api_license', 'API access', '/api-access', true, false, true, false, 90),
  ('data_reports', 'Data reports', '/reports', true, true, true, true, 50),
  ('prediction_contest', 'Predictions', '/predictions', true, true, false, true, 35)
on conflict (key) do update set enabled = true, label = excluded.label, href = excluded.href;

-- Automation flags on site_settings
alter table site_settings add column if not exists revenue_auto_approve_json text not null default
  '{"homepage_takeover":false,"directory_verified":true,"newsletter_sponsor":false,"tender_alerts":true,"author_membership":true,"application_boost":true,"cv_upsell":false,"api_license":false,"data_reports":true,"prediction_contest":true,"live_gifts":true,"classified_bump":true,"promoted_post":true,"news_alerts":true,"lead_credits":true}';
