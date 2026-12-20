-- 0069_scale_discovery_network.sql
-- Scale, discovery, network-effects, automation & retention foundations
-- for large service catalogues (full-text search, API keys, collections,
-- alerts, quality scoring, feature flags, event outbox, search analytics).

-- ── Full-text + trigram search support ──────────────────────────────────
-- PGLite may not support all extensions; CREATE EXTENSION is best-effort.
do $$ begin
  create extension if not exists pg_trgm;
exception when others then null;
end $$;

alter table provider_services
  add column if not exists search_vector tsvector,
  add column if not exists quality_score numeric(5,2) not null default 0,
  add column if not exists quality_flags text not null default '[]',
  add column if not exists language_code text not null default 'en',
  add column if not exists duplicate_of text not null default '',
  add column if not exists last_freshness_check timestamptz,
  add column if not exists availability_synced_at timestamptz;

-- Maintain search_vector from title, summary, tags, location
create or replace function provider_services_search_vector_update() returns trigger as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.tags, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.location, '')), 'D');
  return new;
end
$$ language plpgsql;

drop trigger if exists provider_services_search_vector_trg on provider_services;
create trigger provider_services_search_vector_trg
  before insert or update of title, summary, tags, location
  on provider_services
  for each row execute function provider_services_search_vector_update();

-- Backfill existing rows
update provider_services set search_vector =
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(tags, '')), 'C') ||
  setweight(to_tsvector('english', coalesce(location, '')), 'D')
where search_vector is null;

create index if not exists provider_services_search_gin
  on provider_services using gin (search_vector);
create index if not exists provider_services_title_trgm
  on provider_services using gin (title gin_trgm_ops);
create index if not exists provider_services_category_live_idx
  on provider_services (category_id, status, published_at desc)
  where status = 'live';
create index if not exists provider_services_quality_idx
  on provider_services (quality_score desc)
  where status = 'live';

-- ── Search analytics & gap intelligence ─────────────────────────────────
create table if not exists search_events (
  id text primary key default gen_random_uuid()::text,
  query text not null default '',
  normalized_query text not null default '',
  category text not null default '',
  city text not null default '',
  result_count int not null default 0,
  clicked_service_id text not null default '',
  user_id text not null default '',
  session_key text not null default '',
  source text not null default 'web', -- web | api | widget | voice | image
  latency_ms int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists search_events_query_idx on search_events (normalized_query, created_at desc);
create index if not exists search_events_gap_idx on search_events (result_count, created_at desc)
  where result_count = 0;
create index if not exists search_events_created_idx on search_events (created_at desc);

create table if not exists search_gaps (
  id text primary key default gen_random_uuid()::text,
  normalized_query text not null unique,
  hit_count int not null default 0,
  last_seen_at timestamptz not null default now(),
  sample_queries text not null default '[]',
  status text not null default 'open', -- open | addressed | ignored
  notes text not null default '',
  updated_at timestamptz not null default now()
);

-- ── Public API keys & developer ecosystem ───────────────────────────────
create table if not exists api_keys (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  name text not null default 'Default',
  key_prefix text not null,          -- first 8 chars for display
  key_hash text not null unique,     -- sha256 of full key
  scopes text not null default '["services:read","categories:read"]',
  quota_per_minute int not null default 60,
  quota_per_day int not null default 10000,
  enabled boolean not null default true,
  last_used_at timestamptz,
  request_count bigint not null default 0,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists api_keys_user_idx on api_keys (user_id);
create index if not exists api_keys_hash_idx on api_keys (key_hash) where enabled = true and revoked_at is null;

create table if not exists api_usage (
  id text primary key default gen_random_uuid()::text,
  api_key_id text not null,
  endpoint text not null default '',
  status_code int not null default 200,
  created_at timestamptz not null default now()
);
create index if not exists api_usage_key_day on api_usage (api_key_id, created_at desc);

-- ── Affiliate partner network (extends simple affiliate_links) ──────────
create table if not exists affiliate_partners (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  name text not null,
  email text not null default '',
  website text not null default '',
  status text not null default 'pending', -- pending | active | suspended
  commission_bps int not null default 500, -- basis points (5%)
  cookie_days int not null default 30,
  payout_method text not null default '',
  payout_details text not null default '',
  fraud_score numeric(5,2) not null default 0,
  total_clicks bigint not null default 0,
  total_conversions bigint not null default 0,
  total_earned_cents bigint not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists affiliate_partners_status_idx on affiliate_partners (status);

create table if not exists affiliate_partner_links (
  id text primary key default gen_random_uuid()::text,
  partner_id text not null references affiliate_partners(id) on delete cascade,
  code text not null unique,
  label text not null default '',
  target_path text not null default '/', -- relative path on platform
  campaign text not null default '',
  enabled boolean not null default true,
  clicks bigint not null default 0,
  conversions bigint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_partner_links_partner_idx on affiliate_partner_links (partner_id);

create table if not exists affiliate_conversions (
  id text primary key default gen_random_uuid()::text,
  partner_id text not null,
  link_id text not null default '',
  order_ref text not null default '',
  amount_cents int not null default 0,
  commission_cents int not null default 0,
  status text not null default 'pending', -- pending | approved | paid | rejected
  created_at timestamptz not null default now()
);

-- ── Shared collections / wishlists ──────────────────────────────────────
create table if not exists user_collections (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  title text not null,
  slug text not null,
  description text not null default '',
  visibility text not null default 'private', -- private | unlisted | public
  item_count int not null default 0,
  share_token text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);
create index if not exists user_collections_user_idx on user_collections (user_id, updated_at desc);
create index if not exists user_collections_public_idx on user_collections (visibility, updated_at desc)
  where visibility = 'public';

create table if not exists user_collection_items (
  id text primary key default gen_random_uuid()::text,
  collection_id text not null references user_collections(id) on delete cascade,
  service_id text not null,
  note text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (collection_id, service_id)
);
create index if not exists user_collection_items_svc_idx on user_collection_items (service_id);

-- ── Price / availability alerts ─────────────────────────────────────────
create table if not exists service_alerts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  service_id text not null default '',
  query text not null default '',
  category text not null default '',
  city text not null default '',
  max_price_cents int,
  require_available boolean not null default true,
  channel text not null default 'inapp', -- inapp | email | both
  active boolean not null default true,
  last_notified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists service_alerts_user_idx on service_alerts (user_id, active);
create index if not exists service_alerts_service_idx on service_alerts (service_id) where active = true;

-- ── Feature flags (gradual releases) ────────────────────────────────────
create table if not exists feature_flags (
  key text primary key,
  description text not null default '',
  enabled boolean not null default false,
  rollout_percent int not null default 0, -- 0-100
  allowlist_json text not null default '[]', -- user ids
  metadata_json text not null default '{}',
  updated_at timestamptz not null default now(),
  updated_by text not null default ''
);

insert into feature_flags (key, description, enabled, rollout_percent) values
  ('semantic_search', 'Use full-text / ranked search for services', true, 100),
  ('public_api', 'Public developer API', true, 100),
  ('embed_widgets', 'Embeddable service widgets', true, 100),
  ('collections', 'User collections and wishlists', true, 100),
  ('service_alerts', 'Price and availability alerts', true, 100),
  ('affiliate_partners', 'Affiliate partner network', true, 100),
  ('quality_scoring', 'Automated listing quality scores', true, 100),
  ('compare_services', 'Multi-provider comparison', true, 100),
  ('search_gap_intel', 'Track zero-result searches', true, 100)
on conflict (key) do nothing;

-- ── Event outbox (async indexing, notifications, analytics) ─────────────
create table if not exists event_outbox (
  id text primary key default gen_random_uuid()::text,
  event_type text not null,
  payload_json text not null default '{}',
  status text not null default 'pending', -- pending | processing | done | failed
  attempts int not null default 0,
  available_at timestamptz not null default now(),
  processed_at timestamptz,
  error text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists event_outbox_pending_idx
  on event_outbox (status, available_at)
  where status in ('pending', 'failed');

-- ── Secure messaging (enquiry threads) ──────────────────────────────────
create table if not exists service_threads (
  id text primary key default gen_random_uuid()::text,
  service_id text not null,
  space_id text not null,
  customer_id text not null,
  provider_user_id text not null,
  subject text not null default '',
  status text not null default 'open', -- open | closed | reported
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists service_threads_customer_idx on service_threads (customer_id, last_message_at desc);
create index if not exists service_threads_provider_idx on service_threads (provider_user_id, last_message_at desc);
create index if not exists service_threads_service_idx on service_threads (service_id);

create table if not exists service_messages (
  id text primary key default gen_random_uuid()::text,
  thread_id text not null references service_threads(id) on delete cascade,
  sender_id text not null,
  body text not null,
  attachment_url text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists service_messages_thread_idx on service_messages (thread_id, created_at);

-- ── Provider performance daily rollups ──────────────────────────────────
create table if not exists provider_daily_stats (
  space_id text not null,
  day date not null,
  views int not null default 0,
  clicks int not null default 0,
  enquiries int not null default 0,
  unique_visitors int not null default 0,
  primary key (space_id, day)
);

-- ── Site settings for platform features ─────────────────────────────────
alter table site_settings
  add column if not exists public_api_enabled boolean not null default true,
  add column if not exists embed_widgets_enabled boolean not null default true,
  add column if not exists collections_enabled boolean not null default true,
  add column if not exists service_alerts_enabled boolean not null default true,
  add column if not exists affiliate_partner_commission_bps int not null default 500,
  add column if not exists search_min_rank real not null default 0.05,
  add column if not exists sitemap_services_enabled boolean not null default true;

-- ── Partner microsite stubs ─────────────────────────────────────────────
create table if not exists partner_microsites (
  id text primary key default gen_random_uuid()::text,
  partner_id text not null default '',
  space_id text not null default '',
  slug text not null unique,
  title text not null,
  tagline text not null default '',
  logo_url text not null default '',
  primary_color text not null default '#0f766e',
  custom_domain text not null default '',
  domain_verified boolean not null default false,
  config_json text not null default '{}',
  status text not null default 'draft', -- draft | live | suspended
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists partner_microsites_status_idx on partner_microsites (status, slug);
