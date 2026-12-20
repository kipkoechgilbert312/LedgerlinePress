-- 0070_revenue_seo_growth_engine.sql
-- Complete remaining advanced SEO, revenue, distribution & competitive features (59–80).
-- Builds on house_ads, affiliates, jobs, reader-earn, search_gaps, feature_flags.

-- ── 59 Multi-channel content syndication ────────────────────────────────
create table if not exists syndication_channels (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  channel_type text not null default 'rss', -- rss | atom | partner_api | publisher | webhook
  endpoint_url text not null default '',
  api_key_hint text not null default '',
  format text not null default 'rss2',
  enabled boolean not null default true,
  last_push_at timestamptz,
  last_status text not null default '',
  config_json text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists syndication_log (
  id text primary key default gen_random_uuid()::text,
  channel_id text not null default '',
  entity_type text not null, -- article | service | job
  entity_id text not null,
  action text not null default 'push', -- push | update | delete
  status text not null default 'pending', -- pending | ok | failed
  response_code int not null default 0,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists syndication_log_created_idx on syndication_log (created_at desc);

-- ── 60 News sitemap / editorial discovery ───────────────────────────────
alter table articles
  add column if not exists news_eligible boolean not null default true,
  add column if not exists news_keywords text not null default '',
  add column if not exists news_stock boolean not null default false,
  add column if not exists image_caption text not null default '',
  add column if not exists image_credit text not null default '';

-- ── 61 Search demand intelligence ───────────────────────────────────────
create table if not exists search_demand_snapshots (
  id text primary key default gen_random_uuid()::text,
  source text not null default 'internal', -- internal | gsc | trends | conversion
  query text not null,
  normalized_query text not null default '',
  impressions int not null default 0,
  clicks int not null default 0,
  conversions int not null default 0,
  zero_results int not null default 0,
  avg_position real,
  period_start date not null default current_date,
  period_end date not null default current_date,
  metadata_json text not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists search_demand_query_idx on search_demand_snapshots (normalized_query, period_end desc);

-- ── 62 Automated SEO quality gates ──────────────────────────────────────
create table if not exists seo_quality_checks (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null, -- article | service | landing | page
  entity_id text not null,
  score int not null default 0,
  passed boolean not null default false,
  blockers_json text not null default '[]', -- hard fails that block sitemap
  warnings_json text not null default '[]',
  checks_json text not null default '{}',
  checked_at timestamptz not null default now(),
  unique (entity_type, entity_id)
);
create index if not exists seo_quality_passed_idx on seo_quality_checks (entity_type, passed);

alter table provider_services
  add column if not exists seo_indexable boolean not null default true,
  add column if not exists seo_canonical text not null default '';

alter table articles
  add column if not exists seo_indexable boolean not null default true,
  add column if not exists seo_canonical text not null default '';

-- ── 63 IndexNow / search-engine change notifications ────────────────────
create table if not exists indexnow_submissions (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  host text not null default '',
  key_location text not null default '',
  status text not null default 'pending', -- pending | submitted | failed
  response_code int not null default 0,
  response_body text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists indexnow_created_idx on indexnow_submissions (created_at desc);

alter table site_settings
  add column if not exists indexnow_enabled boolean not null default true,
  add column if not exists indexnow_key text not null default '',
  add column if not exists bing_webmaster_key text not null default '',
  add column if not exists syndication_enabled boolean not null default true,
  add column if not exists news_sitemap_enabled boolean not null default true,
  add column if not exists seo_gates_enabled boolean not null default true,
  add column if not exists lead_marketplace_enabled boolean not null default true,
  add column if not exists commission_bps_default int not null default 1000,
  add column if not exists paid_api_enabled boolean not null default true,
  add column if not exists membership_enabled boolean not null default true,
  add column if not exists revenue_forecast_enabled boolean not null default true;

-- ── 64 Self-service advertiser portal (extends house_ads / ad_packages) ─
create table if not exists advertiser_accounts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  business_name text not null,
  contact_email text not null default '',
  contact_phone text not null default '',
  billing_method text not null default '',
  balance_cents int not null default 0,
  status text not null default 'active', -- active | suspended | pending
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists ad_campaigns (
  id text primary key default gen_random_uuid()::text,
  advertiser_id text not null,
  name text not null,
  objective text not null default 'traffic', -- traffic | leads | awareness
  status text not null default 'draft', -- draft | pending_review | live | paused | ended
  budget_cents int not null default 0,
  spent_cents int not null default 0,
  daily_cap_cents int not null default 0,
  start_at timestamptz,
  end_at timestamptz,
  targeting_json text not null default '{}', -- geo, category, device
  frequency_cap int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ad_campaigns_advertiser_idx on ad_campaigns (advertiser_id, status);

create table if not exists ad_campaign_creatives (
  id text primary key default gen_random_uuid()::text,
  campaign_id text not null,
  house_ad_id text not null default '',
  headline text not null default '',
  body text not null default '',
  image_url text not null default '',
  cta_url text not null default '',
  placements text not null default '[]',
  impressions int not null default 0,
  clicks int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

-- ── 65–66 Sponsored placements + yield ──────────────────────────────────
create table if not exists ad_yield_daily (
  day date not null,
  placement text not null,
  device text not null default 'all',
  geo text not null default 'all',
  impressions int not null default 0,
  clicks int not null default 0,
  revenue_cents int not null default 0,
  viewable_impressions int not null default 0,
  primary key (day, placement, device, geo)
);

create table if not exists sponsored_service_placements (
  id text primary key default gen_random_uuid()::text,
  service_id text not null,
  space_id text not null default '',
  advertiser_user_id text not null default '',
  placement text not null default 'search_top', -- search_top | category_rail | home_featured
  label text not null default 'Sponsored',
  bid_cents int not null default 0,
  budget_cents int not null default 0,
  spent_cents int not null default 0,
  status text not null default 'pending', -- pending | live | paused | exhausted
  start_at timestamptz,
  end_at timestamptz,
  impressions int not null default 0,
  clicks int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists sponsored_svc_live_idx on sponsored_service_placements (placement, status)
  where status = 'live';

-- ── 67 Qualified lead marketplace ───────────────────────────────────────
create table if not exists lead_offers (
  id text primary key default gen_random_uuid()::text,
  service_id text not null default '',
  space_id text not null default '',
  category text not null default '',
  city text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'open', -- open | sold | expired | refunded
  customer_name text not null default '',
  customer_phone text not null default '',
  customer_email text not null default '',
  message text not null default '',
  consent boolean not null default false,
  quality_score int not null default 50,
  buyer_user_id text not null default '',
  sold_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists lead_offers_open_idx on lead_offers (status, category, city, created_at desc);

create table if not exists lead_purchases (
  id text primary key default gen_random_uuid()::text,
  lead_id text not null,
  buyer_user_id text not null,
  amount_cents int not null default 0,
  currency text not null default 'KES',
  payment_ref text not null default '',
  status text not null default 'paid', -- paid | refunded | disputed
  created_at timestamptz not null default now()
);

-- ── 68 Transaction commission engine ────────────────────────────────────
create table if not exists commission_rules (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  applies_to text not null default 'booking', -- booking | lead | job | service_payment
  rate_bps int not null default 1000, -- 10%
  min_cents int not null default 0,
  max_cents int,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

insert into commission_rules (id, name, applies_to, rate_bps) values
  ('comm-booking', 'Default booking commission', 'booking', 1000),
  ('comm-lead', 'Lead marketplace fee', 'lead', 0),
  ('comm-job', 'Job post commission', 'job', 500)
on conflict (id) do nothing;

create table if not exists commission_ledger (
  id text primary key default gen_random_uuid()::text,
  rule_id text not null default '',
  source_type text not null,
  source_id text not null,
  provider_user_id text not null default '',
  gross_cents int not null default 0,
  commission_cents int not null default 0,
  net_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'pending', -- pending | settled | reversed
  created_at timestamptz not null default now()
);
create index if not exists commission_ledger_provider_idx on commission_ledger (provider_user_id, created_at desc);

-- ── 69 Premium business intelligence ────────────────────────────────────
create table if not exists bi_subscriptions (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  plan_key text not null default 'insights_monthly',
  status text not null default 'active',
  price_cents int not null default 0,
  currency text not null default 'KES',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists bi_reports (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  report_type text not null default 'provider_performance',
  title text not null,
  payload_json text not null default '{}',
  period_start date,
  period_end date,
  created_at timestamptz not null default now()
);

-- ── 70 Paid API / data products (extends api_keys) ──────────────────────
alter table api_keys
  add column if not exists plan_key text not null default 'free',
  add column if not exists price_cents_monthly int not null default 0,
  add column if not exists data_product text not null default 'catalogue'; -- catalogue | analytics | full

create table if not exists api_plan_catalog (
  key text primary key,
  name text not null,
  description text not null default '',
  price_cents_monthly int not null default 0,
  quota_per_day int not null default 1000,
  scopes_json text not null default '["services:read"]',
  enabled boolean not null default true
);

insert into api_plan_catalog (key, name, description, price_cents_monthly, quota_per_day, scopes_json) values
  ('free', 'Free', 'Limited catalogue read', 0, 1000, '["services:read","categories:read"]'),
  ('pro', 'Pro API', 'Higher limits + analytics scope', 500000, 50000, '["services:read","categories:read","analytics:read"]'),
  ('enterprise', 'Enterprise', 'Full data products', 2500000, 500000, '["*"]')
on conflict (key) do nothing;

-- ── 71 Newsletter sponsorship marketplace ───────────────────────────────
create table if not exists newsletter_sponsorships (
  id text primary key default gen_random_uuid()::text,
  sponsor_name text not null,
  sponsor_user_id text not null default '',
  issue_date date,
  slot text not null default 'primary', -- primary | secondary | footer
  headline text not null default '',
  body text not null default '',
  cta_url text not null default '',
  price_cents int not null default 0,
  status text not null default 'pending', -- pending | approved | sent | rejected
  created_at timestamptz not null default now()
);

-- ── 72 Paid job / recruitment products ──────────────────────────────────
alter table site_settings
  add column if not exists job_post_price_cents int not null default 0,
  add column if not exists job_premium_price_cents int not null default 250000,
  add column if not exists job_employer_sub_cents int not null default 500000;

create table if not exists job_products (
  key text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  duration_days int not null default 30,
  featured boolean not null default false,
  enabled boolean not null default true
);

insert into job_products (key, name, description, price_cents, duration_days, featured) values
  ('job_standard', 'Standard job post', '30-day listing', 0, 30, false),
  ('job_featured', 'Featured job', 'Highlighted + 30 days', 250000, 30, true),
  ('employer_pro', 'Employer Pro', 'Unlimited posts + CV search (monthly)', 500000, 30, true)
on conflict (key) do nothing;

-- ── 73 Creator / publisher revenue sharing ──────────────────────────────
create table if not exists creator_revenue_shares (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  period_month date not null, -- first of month
  source text not null default 'ads', -- ads | subscriptions | tips | affiliate
  attributable_cents int not null default 0,
  share_bps int not null default 5000,
  payout_cents int not null default 0,
  status text not null default 'accrued', -- accrued | paid | held
  created_at timestamptz not null default now(),
  unique (user_id, period_month, source)
);

-- ── 74 Membership / premium content bundles ─────────────────────────────
create table if not exists membership_plans (
  key text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  interval text not null default 'month', -- month | year
  perks_json text not null default '[]',
  enabled boolean not null default true
);

insert into membership_plans (key, name, description, price_cents, interval, perks_json) values
  ('reader_plus', 'Reader Plus', 'Ad-light reading + early access', 29900, 'month', '["ad_light","early_access"]'),
  ('reader_annual', 'Reader Annual', 'Full year Reader Plus', 299000, 'year', '["ad_light","early_access","badge"]')
on conflict (key) do nothing;

create table if not exists memberships (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  plan_key text not null,
  status text not null default 'active',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists memberships_user_idx on memberships (user_id, status);

-- ── 75 Revenue attribution & fraud ──────────────────────────────────────
create table if not exists revenue_attribution (
  id text primary key default gen_random_uuid()::text,
  event_type text not null, -- click | lead | purchase | subscription
  channel text not null default 'direct', -- organic | paid | referral | affiliate | email | social
  campaign text not null default '',
  entity_type text not null default '',
  entity_id text not null default '',
  user_id text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  fraud_flag boolean not null default false,
  fraud_reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists revenue_attr_channel_idx on revenue_attribution (channel, created_at desc);
create index if not exists revenue_attr_fraud_idx on revenue_attribution (fraud_flag, created_at desc) where fraud_flag = true;

-- ── 76 Knowledge graph / entity resolution ──────────────────────────────
create table if not exists kg_entities (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null, -- person | organization | service | location | topic | job | article
  canonical_name text not null,
  slug text not null,
  same_as_json text not null default '[]',
  properties_json text not null default '{}',
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, slug)
);
create index if not exists kg_entities_type_idx on kg_entities (entity_type, canonical_name);

create table if not exists kg_relations (
  id text primary key default gen_random_uuid()::text,
  from_entity_id text not null,
  to_entity_id text not null,
  relation text not null, -- authored | provides | located_in | related_to | employs | about
  weight real not null default 1,
  evidence_json text not null default '{}',
  created_at timestamptz not null default now(),
  unique (from_entity_id, to_entity_id, relation)
);
create index if not exists kg_relations_from_idx on kg_relations (from_entity_id);
create index if not exists kg_relations_to_idx on kg_relations (to_entity_id);

-- ── 77 Revenue-aware recommendations ────────────────────────────────────
create table if not exists recommendation_events (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  session_key text not null default '',
  context_type text not null default '', -- article | service | home | search
  context_id text not null default '',
  recommended_type text not null,
  recommended_id text not null,
  rank int not null default 0,
  is_sponsored boolean not null default false,
  clicked boolean not null default false,
  converted boolean not null default false,
  revenue_cents int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists rec_events_created_idx on recommendation_events (created_at desc);

-- ── 78 Ad demand / yield management extras ──────────────────────────────
create table if not exists ad_experiments (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  hypothesis text not null default '',
  status text not null default 'running', -- draft | running | concluded
  variants_json text not null default '[]',
  metrics_json text not null default '{}',
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── 79 Automated business growth engine ─────────────────────────────────
create table if not exists growth_opportunities (
  id text primary key default gen_random_uuid()::text,
  space_id text not null default '',
  user_id text not null default '',
  opportunity_type text not null, -- incomplete_profile | low_conversion | missed_enquiries | high_demand | upgrade
  title text not null,
  detail text not null default '',
  score int not null default 0,
  status text not null default 'open', -- open | acted | dismissed
  action_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists growth_opp_user_idx on growth_opportunities (user_id, status, score desc);

-- ── 80 Revenue forecasting / unit economics ─────────────────────────────
create table if not exists revenue_forecasts (
  id text primary key default gen_random_uuid()::text,
  period_month date not null,
  stream text not null, -- subscriptions | advertising | leads | commissions | jobs | api | membership
  forecast_cents int not null default 0,
  actual_cents int not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now(),
  unique (period_month, stream)
);

create table if not exists unit_economics_daily (
  day date primary key,
  new_users int not null default 0,
  active_users int not null default 0,
  cac_cents int not null default 0,
  revenue_cents int not null default 0,
  refunds_cents int not null default 0,
  contribution_cents int not null default 0,
  notes text not null default ''
);

-- Feature flags for this release
insert into feature_flags (key, description, enabled, rollout_percent) values
  ('indexnow', 'IndexNow URL submission to Bing and participating engines', true, 100),
  ('news_sitemap', 'Google News-style sitemap for eligible articles', true, 100),
  ('seo_quality_gates', 'Block thin/duplicate pages from indexable sitemaps', true, 100),
  ('syndication', 'Multi-channel content syndication', true, 100),
  ('advertiser_portal', 'Self-service advertiser campaigns', true, 100),
  ('lead_marketplace', 'Qualified lead marketplace', true, 100),
  ('commission_engine', 'Transaction commission ledger', true, 100),
  ('memberships', 'Reader membership plans', true, 100),
  ('knowledge_graph', 'Entity graph for discovery', true, 100),
  ('growth_engine', 'Provider growth opportunities', true, 100),
  ('revenue_forecast', 'Revenue and unit-economics snapshots', true, 100)
on conflict (key) do nothing;
