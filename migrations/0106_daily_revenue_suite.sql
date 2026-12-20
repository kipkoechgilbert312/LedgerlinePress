-- ============================================================
-- 0106 Daily revenue suite
-- Classified bumps, promoted posts, alerts, lead credits,
-- jobseeker boost, live pin/banner, daily quiz pots
-- Admin enable/disable via feature_registry + daily_revenue_settings
-- ============================================================

-- Master toggles + prices (admin)
create table if not exists daily_revenue_settings (
  feature_key text primary key,
  enabled boolean not null default true,
  label text not null default '',
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_hours int not null default 24,
  extra jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

insert into daily_revenue_settings (feature_key, enabled, label, description, price_cents, duration_hours, extra) values
  ('classified_bump', true, 'Classified daily bump', 'Push listing to top for 24h. Optional auto-renew.', 5000, 24,
   '{"auto_renew_days":7,"auto_renew_price_cents":30000}'::jsonb),
  ('promoted_post', true, 'Promoted post (24h)', 'Boost a social/community post on home & feed for 24 hours.', 10000, 24, '{}'::jsonb),
  ('news_alerts', true, 'News alerts (SMS/WhatsApp)', 'Breaking news to phone. Weekly or monthly plan.', 5000, 168,
   '{"plans":[{"id":"weekly","days":7,"price_cents":5000},{"id":"monthly","days":30,"price_cents":15000}]}'::jsonb),
  ('lead_credits', true, 'Lead credits', 'Buy credits; each article lead form deducts one credit.', 2000, 0,
   '{"pack_sizes":[{"n":10,"price_cents":15000},{"n":50,"price_cents":60000},{"n":100,"price_cents":100000}]}'::jsonb),
  ('jobseeker_boost', true, 'Jobseeker visibility boost', 'Rank higher in applicant lists for N days.', 15000, 168,
   '{"days_options":[7,14,30]}'::jsonb),
  ('live_pin', true, 'Live pin / banner', 'Pin a message or sponsor banner during a live stream.', 3000, 1,
   '{"minutes_options":[5,15,30,60]}'::jsonb),
  ('daily_quiz', true, 'Daily quiz pot', 'Enter daily quiz; platform fee from pot.', 2000, 24,
   '{"platform_fee_bps":1000,"min_entrants":5}'::jsonb)
on conflict (feature_key) do nothing;

-- Classified bumps
alter table classified_listings add column if not exists bumped_until timestamptz;
alter table classified_listings add column if not exists bump_auto_renew boolean not null default false;
alter table classified_listings add column if not exists bump_auto_renew_until timestamptz;

create table if not exists classified_bump_orders (
  id text primary key default gen_random_uuid()::text,
  listing_id text not null,
  user_id text not null,
  amount_cents int not null default 0,
  hours int not null default 24,
  auto_renew boolean not null default false,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists classified_bump_listing_idx on classified_bump_orders (listing_id, created_at desc);

-- Promoted posts
create table if not exists promoted_posts (
  id text primary key default gen_random_uuid()::text,
  post_id text not null default '',
  user_id text not null,
  title text not null default '',
  body text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | live | expired | cancelled
  start_at timestamptz,
  end_at timestamptz,
  impressions int not null default 0,
  clicks int not null default 0,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists promoted_posts_live_idx on promoted_posts (status, end_at);

-- News alert subscriptions
create table if not exists news_alert_subs (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  channel text not null default 'sms', -- sms | whatsapp
  phone text not null default '',
  topics text not null default '[]', -- JSON array
  counties text not null default '[]',
  plan_id text not null default 'weekly',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | expired | cancelled
  starts_at timestamptz,
  ends_at timestamptz,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists news_alert_subs_user_idx on news_alert_subs (user_id, status);

-- Lead credits + form leads
create table if not exists lead_credit_accounts (
  user_id text primary key,
  balance int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists lead_credit_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  credits int not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table if not exists lead_forms (
  id text primary key default gen_random_uuid()::text,
  owner_user_id text not null,
  title text not null,
  article_slug text not null default '',
  cta_label text not null default 'Get a quote',
  fields_json text not null default '["name","phone","message"]',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Extend the legacy lead tables without removing existing data.
alter table lead_forms
  add column if not exists owner_user_id text not null default '',
  add column if not exists title text not null default '',
  add column if not exists article_slug text not null default '',
  add column if not exists active boolean not null default true;

update lead_forms
set title = name
where title = '';

update lead_forms
set active = enabled;

alter table lead_submissions
  add column if not exists owner_user_id text not null default '',
  add column if not exists payload jsonb not null default '{}',
  add column if not exists credit_charged boolean not null default false;

update lead_submissions
set owner_user_id = user_id
where owner_user_id = '';

update lead_submissions
set payload = data_json::jsonb
where payload = '{}'::jsonb
  and data_json <> '';

create index if not exists lead_submissions_owner_idx
  on lead_submissions (owner_user_id, created_at desc);

-- Jobseeker visibility boost
create table if not exists jobseeker_boosts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null default 0,
  days int not null default 7,
  status text not null default 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists jobseeker_boosts_user_idx on jobseeker_boosts (user_id, ends_at desc);

alter table profiles add column if not exists jobseeker_boosted_until timestamptz;

-- Live pin / banner during stream
create table if not exists live_pins (
  id text primary key default gen_random_uuid()::text,
  live_post_id text not null default '',
  user_id text not null,
  pin_type text not null default 'message', -- message | banner
  message text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  amount_cents int not null default 0,
  minutes int not null default 15,
  status text not null default 'pending',
  start_at timestamptz,
  end_at timestamptz,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists live_pins_active_idx on live_pins (live_post_id, status, end_at);

-- Daily quiz pots
create table if not exists daily_quizzes (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  question text not null,
  options_json text not null default '[]', -- [{id,label,correct?}]
  quiz_date date not null,
  entry_price_cents int not null default 2000,
  platform_fee_bps int not null default 1000,
  status text not null default 'open', -- open | closed | settled
  correct_option_id text not null default '',
  pot_cents int not null default 0,
  entrant_count int not null default 0,
  ends_at timestamptz,
  settled_at timestamptz,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists daily_quizzes_date_idx on daily_quizzes (quiz_date);

create table if not exists daily_quiz_entries (
  id text primary key default gen_random_uuid()::text,
  quiz_id text not null references daily_quizzes(id) on delete cascade,
  user_id text not null,
  option_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | won | lost | refunded
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  unique (quiz_id, user_id)
);

-- STK feature keys
insert into feature_stk_enabled (feature_key, enabled, min_cents, label) values
  ('classified_bump', true, 100, 'Classified bump'),
  ('promoted_post', true, 100, 'Promoted post'),
  ('news_alerts', true, 100, 'News alerts'),
  ('lead_credits', true, 100, 'Lead credits'),
  ('jobseeker_boost', true, 100, 'Jobseeker boost'),
  ('live_pin', true, 100, 'Live pin/banner'),
  ('daily_quiz', true, 100, 'Daily quiz entry')
on conflict (feature_key) do nothing;

-- Feature registry (nav / homepage / admin toggles)
insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values
  ('classified_bump', 'Listing bump', 'Bump classifieds to the top daily.', true, true, false, false, false, 61, '⬆️', '/classifieds', 'classified_bump'),
  ('promoted_post', 'Promote post', 'Boost a post for 24 hours.', true, true, true, false, true, 62, '🚀', '/promote', 'promoted_post'),
  ('news_alerts', 'News alerts', 'SMS/WhatsApp breaking news plans.', true, true, true, true, true, 63, '📱', '/alerts', 'news_alerts'),
  ('lead_credits', 'Lead credits', 'Buy leads from article forms.', true, true, true, false, false, 64, '🎯', '/leads/credits', 'lead_credits'),
  ('jobseeker_boost', 'Profile boost', 'Jobseeker visibility boost.', true, true, true, false, false, 65, '⭐', '/jobs/boost', 'jobseeker_boost'),
  ('live_pin', 'Live pin', 'Pin message or banner on live.', true, true, false, false, false, 66, '📌', '/live', 'live_pin'),
  ('daily_quiz', 'Daily quiz', 'Enter the daily quiz pot.', true, true, true, true, true, 67, '🧠', '/quiz', 'daily_quiz')
on conflict (key) do update set
  description = excluded.description,
  href = excluded.href,
  enabled = true;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
  ('nav_promote', 'Promote', '/promote', 'top', 'promoted_post', true, 47),
  ('nav_alerts', 'Alerts', '/alerts', 'top', 'news_alerts', true, 48),
  ('nav_quiz', 'Quiz', '/quiz', 'top', 'daily_quiz', true, 49),
  ('ft_alerts', 'News alerts', '/alerts', 'footer', 'news_alerts', true, 48),
  ('ft_quiz', 'Daily quiz', '/quiz', 'footer', 'daily_quiz', true, 49)
on conflict (id) do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('promote', true, 'Promote post'),
  ('alerts', true, 'News alerts'),
  ('quiz', true, 'Daily quiz'),
  ('leads_credits', true, 'Lead credits'),
  ('jobseeker_boost', true, 'Jobseeker boost')
on conflict (page_key) do nothing;
