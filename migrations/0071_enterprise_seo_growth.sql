-- 0071_enterprise_seo_growth.sql
-- All 35 advanced technical SEO, search intelligence, authority & SEO-to-revenue features.

-- ── 1 Crawl-budget intelligence ─────────────────────────────────────────
drop table if exists crawl_events cascade;
create table if not exists crawl_events (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  bot text not null default '',
  status_code int not null default 200,
  bytes int not null default 0,
  response_ms int not null default 0,
  is_valuable boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists crawl_events_url_idx on crawl_events (url, created_at desc);
create index if not exists crawl_events_bot_idx on crawl_events (bot, created_at desc);

create table if not exists crawl_budget_daily (
  day date not null,
  bot text not null default 'all',
  total_requests int not null default 0,
  valuable_requests int not null default 0,
  wasted_requests int not null default 0,
  error_requests int not null default 0,
  primary key (day, bot)
);

-- ── 2 Search-engine log-file analyzer storage ───────────────────────────
create table if not exists bot_log_imports (
  id text primary key default gen_random_uuid()::text,
  source text not null default 'upload',
  line_count int not null default 0,
  googlebot_hits int not null default 0,
  bingbot_hits int not null default 0,
  error_hits int not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ── 3 SEO dependency / URL health ───────────────────────────────────────
create table if not exists url_health_issues (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  issue_type text not null, -- broken_link | redirect_chain | redirect_loop | accidental_noindex | canonical_conflict | soft_404 | server_error
  severity text not null default 'medium', -- low | medium | high | critical
  detail text not null default '',
  source_url text not null default '',
  status text not null default 'open', -- open | fixed | ignored
  detected_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists url_health_status_idx on url_health_issues (status, severity, detected_at desc);

-- ── 4 Indexation intelligence ───────────────────────────────────────────
create table if not exists indexation_status (
  url text primary key,
  entity_type text not null default 'page',
  entity_id text not null default '',
  submitted boolean not null default false,
  discovered boolean not null default false,
  crawled boolean not null default false,
  indexed boolean not null default false,
  excluded boolean not null default false,
  deindexed boolean not null default false,
  exclusion_reason text not null default '',
  last_crawled_at timestamptz,
  last_checked_at timestamptz not null default now(),
  priority int not null default 50
);
create index if not exists indexation_priority_idx on indexation_status (indexed, priority desc, last_checked_at);

-- ── 5 Duplicate / canonical conflicts ───────────────────────────────────
create table if not exists duplicate_clusters (
  id text primary key default gen_random_uuid()::text,
  fingerprint text not null,
  canonical_url text not null default '',
  member_urls text not null default '[]',
  member_count int not null default 0,
  status text not null default 'open', -- open | consolidated | ignored
  created_at timestamptz not null default now(),
  unique (fingerprint)
);

-- ── 6 Programmatic landing pages (extend existing SEO landings) ─────────
create table if not exists programmatic_landings (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  h1 text not null default '',
  intro_md text not null default '',
  category text not null default '',
  city text not null default '',
  industry text not null default '',
  demand_score int not null default 0,
  uniqueness_score int not null default 0,
  indexable boolean not null default false,
  content_hash text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists prog_landings_indexable_idx on programmatic_landings (indexable, demand_score desc);

-- ── 7 Dynamic internal-link graph ───────────────────────────────────────
create table if not exists internal_links (
  id text primary key default gen_random_uuid()::text,
  from_url text not null,
  to_url text not null,
  anchor text not null default '',
  link_type text not null default 'auto', -- auto | editorial | nav | footer
  created_at timestamptz not null default now(),
  unique (from_url, to_url, link_type)
);
create index if not exists internal_links_to_idx on internal_links (to_url);
create index if not exists internal_links_from_idx on internal_links (from_url);

create table if not exists orphan_pages (
  url text primary key,
  entity_type text not null default '',
  entity_id text not null default '',
  inbound_count int not null default 0,
  depth int not null default 99,
  detected_at timestamptz not null default now()
);

-- ── 8 Location SEO architecture ─────────────────────────────────────────
create table if not exists location_pages (
  id text primary key default gen_random_uuid()::text,
  country text not null default 'KE',
  region text not null default '',
  city text not null,
  slug text not null unique,
  title text not null,
  body_md text not null default '',
  lat real,
  lng real,
  service_count int not null default 0,
  indexable boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── 9 Faceted navigation SEO controller ─────────────────────────────────
create table if not exists facet_seo_rules (
  id text primary key default gen_random_uuid()::text,
  facet_key text not null, -- price | city | rating | category | availability | sort
  allow_index boolean not null default false,
  allow_follow boolean not null default true,
  max_combinations int not null default 0,
  canonical_strategy text not null default 'strip', -- strip | self | parent
  notes text not null default '',
  unique (facet_key)
);

insert into facet_seo_rules (facet_key, allow_index, allow_follow, max_combinations, canonical_strategy, notes) values
  ('category', true, true, 5000, 'self', 'Category pages are indexable'),
  ('city', true, true, 2000, 'self', 'City pages indexable when contentful'),
  ('price', false, true, 0, 'strip', 'Price filters noindex'),
  ('rating', false, true, 0, 'strip', 'Rating filters noindex'),
  ('availability', false, true, 0, 'strip', 'Availability filters noindex'),
  ('sort', false, false, 0, 'strip', 'Sort params noindex nofollow')
on conflict (facet_key) do nothing;

-- ── 10 Page indexability scoring (extends seo_quality_checks) ───────────
alter table seo_quality_checks
  add column if not exists uniqueness_score int not null default 0,
  add column if not exists usefulness_score int not null default 0,
  add column if not exists discoverability_score int not null default 0,
  add column if not exists business_value_score int not null default 0;

-- ── 11 Sitemap orchestration metadata ───────────────────────────────────
create table if not exists sitemap_shards (
  id text primary key default gen_random_uuid()::text,
  shard_key text not null unique, -- services | providers | stories | news | locations | landings
  path text not null,
  url_count int not null default 0,
  last_built_at timestamptz,
  lastmod date
);

insert into sitemap_shards (shard_key, path) values
  ('core', '/sitemap/core.xml'),
  ('stories', '/sitemap/stories.xml'),
  ('writers', '/sitemap/writers.xml'),
  ('services', '/sitemap/services.xml'),
  ('providers', '/sitemap/providers.xml'),
  ('categories', '/sitemap/categories.xml'),
  ('news', '/sitemap/news.xml'),
  ('locations', '/sitemap/locations.xml'),
  ('landings', '/sitemap/landings.xml')
on conflict (shard_key) do nothing;

-- ── 12 Change notification pipeline (extends indexnow) ──────────────────
create table if not exists url_change_queue (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  change_type text not null default 'update', -- create | update | delete
  entity_type text not null default '',
  entity_id text not null default '',
  status text not null default 'pending', -- pending | notified | failed
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);
create index if not exists url_change_queue_pending_idx on url_change_queue (status, created_at)
  where status = 'pending';

-- ── 13–20 Search intelligence ───────────────────────────────────────────
create table if not exists keyword_page_map (
  id text primary key default gen_random_uuid()::text,
  keyword text not null,
  normalized_keyword text not null,
  target_url text not null default '',
  intent text not null default 'service', -- service | provider | comparison | guide | local
  cannibalization_urls text not null default '[]',
  volume_est int not null default 0,
  updated_at timestamptz not null default now(),
  unique (normalized_keyword)
);

create table if not exists competitor_gaps (
  id text primary key default gen_random_uuid()::text,
  competitor_domain text not null,
  topic text not null,
  their_url text not null default '',
  our_url text not null default '',
  gap_type text not null default 'missing', -- missing | weaker | opportunity
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists serp_snapshots (
  id text primary key default gen_random_uuid()::text,
  query text not null,
  device text not null default 'mobile',
  position int,
  url text not null default '',
  impressions int not null default 0,
  clicks int not null default 0,
  ctr real,
  captured_at timestamptz not null default now()
);
create index if not exists serp_snapshots_query_idx on serp_snapshots (query, captured_at desc);

create table if not exists content_decay (
  url text primary key,
  peak_clicks int not null default 0,
  recent_clicks int not null default 0,
  decay_pct real not null default 0,
  last_good_at timestamptz,
  flagged_at timestamptz not null default now(),
  status text not null default 'open'
);

create table if not exists seo_experiments (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  url text not null,
  experiment_type text not null default 'title', -- title | description | layout | internal_links
  variants_json text not null default '[]',
  baseline_metrics_json text not null default '{}',
  result_metrics_json text not null default '{}',
  status text not null default 'running',
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists search_intent_rules (
  id text primary key default gen_random_uuid()::text,
  pattern text not null,
  intent text not null,
  target_template text not null default '',
  priority int not null default 100
);

insert into search_intent_rules (id, pattern, intent, target_template, priority) values
  ('intent-near', 'near me|nearby|close to', 'local', '/spaces/search?q={q}&city={city}', 10),
  ('intent-how', 'how to|guide|tutorial', 'guide', '/guide', 20),
  ('intent-compare', 'vs|versus|compare|best', 'comparison', '/compare', 30),
  ('intent-hire', 'hire|book|find a', 'service', '/spaces/search?q={q}', 40)
on conflict (id) do nothing;

-- ── 21–25 Structured data & AI visibility ───────────────────────────────
create table if not exists structured_data_registry (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  schema_type text not null, -- Organization | BreadcrumbList | Service | Article | LocalBusiness | Product
  payload_json text not null default '{}',
  valid boolean not null default true,
  errors_json text not null default '[]',
  last_validated_at timestamptz not null default now(),
  unique (url, schema_type)
);

create table if not exists ai_citations (
  id text primary key default gen_random_uuid()::text,
  topic text not null,
  cited_url text not null default '',
  engine text not null default 'unknown', -- chatgpt | perplexity | bing_copilot | other
  competitor_cited boolean not null default false,
  notes text not null default '',
  observed_at timestamptz not null default now()
);

create table if not exists crawler_access_rules (
  id text primary key default gen_random_uuid()::text,
  user_agent_pattern text not null,
  allow boolean not null default true,
  path_prefix text not null default '/',
  notes text not null default '',
  updated_at timestamptz not null default now()
);

insert into crawler_access_rules (id, user_agent_pattern, allow, path_prefix, notes) values
  ('ua-google', 'Googlebot', true, '/', 'Allow Googlebot public pages'),
  ('ua-bing', 'bingbot', true, '/', 'Allow Bingbot'),
  ('ua-block-private', '.*', false, '/desk', 'Never allow crawlers on desk'),
  ('ua-block-api', '.*', false, '/api/', 'API is not for SEO crawlers')
on conflict (id) do nothing;

create table if not exists hreflang_entries (
  id text primary key default gen_random_uuid()::text,
  url text not null,
  lang text not null, -- en | sw | fr
  region text not null default '',
  alternate_url text not null,
  unique (url, lang, region)
);

-- ── 26–30 Authority / trust ─────────────────────────────────────────────
create table if not exists backlink_opportunities (
  id text primary key default gen_random_uuid()::text,
  domain text not null,
  page_url text not null default '',
  opportunity_type text not null default 'mention', -- mention | directory | association | press | data
  relevance_score int not null default 50,
  status text not null default 'open',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists original_data_reports (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body_md text not null default '',
  data_json text not null default '{}',
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists broken_backlink_targets (
  id text primary key default gen_random_uuid()::text,
  external_url text not null default '',
  broken_path text not null,
  suggested_url text not null default '',
  status text not null default 'open',
  detected_at timestamptz not null default now()
);

-- Provider verification already exists in verification migrations; add review authenticity
create table if not exists review_moderation_events (
  id text primary key default gen_random_uuid()::text,
  review_id text not null default '',
  entity_type text not null default 'service',
  entity_id text not null default '',
  signal text not null, -- burst | duplicate_text | self_review | vpn | low_trust
  action text not null default 'flagged', -- flagged | removed | approved
  detail text not null default '',
  created_at timestamptz not null default now()
);

-- ── 31–35 SEO-to-revenue ────────────────────────────────────────────────
create table if not exists seo_revenue_attribution (
  id text primary key default gen_random_uuid()::text,
  landing_url text not null,
  query_group text not null default '',
  registrations int not null default 0,
  enquiries int not null default 0,
  subscriptions int not null default 0,
  purchases int not null default 0,
  revenue_cents int not null default 0,
  period_start date not null default current_date,
  period_end date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists seo_rev_landing_idx on seo_revenue_attribution (landing_url, period_end desc);

create table if not exists high_intent_pages (
  url text primary key,
  intent_score int not null default 0,
  demand_score int not null default 0,
  conversion_rate real not null default 0,
  priority_rank int not null default 100,
  updated_at timestamptz not null default now()
);

create table if not exists organic_retention_events (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  session_key text not null default '',
  action text not null, -- save | share | follow | alert_subscribe | return
  url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists landing_conversion_funnel (
  id text primary key default gen_random_uuid()::text,
  landing_url text not null,
  device text not null default 'unknown',
  geo text not null default '',
  source text not null default 'organic',
  step text not null, -- land | engage | enquiry | convert | abandon
  sessions int not null default 0,
  day date not null default current_date,
  unique (landing_url, device, geo, source, step, day)
);

create table if not exists traffic_quality_signals (
  id text primary key default gen_random_uuid()::text,
  ip_hash text not null default '',
  user_agent text not null default '',
  signal text not null, -- bot | spam_form | click_fraud | fake_referral | suspicious_provider
  url text not null default '',
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists traffic_quality_created_idx on traffic_quality_signals (created_at desc);

-- Settings
alter table site_settings
  add column if not exists crawl_tracking_enabled boolean not null default true,
  add column if not exists facet_seo_strict boolean not null default true,
  add column if not exists programmatic_landings_enabled boolean not null default true,
  add column if not exists seo_experiments_enabled boolean not null default true,
  add column if not exists ai_visibility_tracking boolean not null default true;

insert into feature_flags (key, description, enabled, rollout_percent) values
  ('crawl_intelligence', 'Crawl budget and bot log analysis', true, 100),
  ('url_health_monitor', 'Broken links, redirects, noindex conflicts', true, 100),
  ('indexation_engine', 'Submitted/crawled/indexed status tracking', true, 100),
  ('programmatic_landings', 'Demand-driven landing pages with quality gates', true, 100),
  ('internal_link_graph', 'Auto internal links and orphan detection', true, 100),
  ('facet_seo_controller', 'Filter URL indexability rules', true, 100),
  ('seo_intelligence', 'Keyword map, decay, SERP, experiments', true, 100),
  ('structured_data_system', 'Schema registry and validation', true, 100),
  ('seo_revenue_intel', 'Organic revenue attribution and funnels', true, 100)
on conflict (key) do nothing;
