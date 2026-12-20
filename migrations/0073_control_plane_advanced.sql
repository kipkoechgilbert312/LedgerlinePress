-- 0073_control_plane_advanced.sql
-- Features 56–95 + Ledgerline Quality & Revenue Control Plane.

-- ── A. SEO / search infrastructure (56–63) ──────────────────────────────
-- 56 Search entity graph (extends kg_*)
create table if not exists search_entity_aliases (
  id text primary key default gen_random_uuid()::text,
  entity_id text not null,
  alias text not null,
  language_code text not null default 'en',
  unique (entity_id, alias, language_code)
);

-- 57 Multilingual
create table if not exists content_translations (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null,
  entity_id text not null,
  language_code text not null,
  title text not null default '',
  summary text not null default '',
  body text not null default '',
  slug text not null default '',
  status text not null default 'draft', -- draft | published
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_id, language_code)
);
create index if not exists content_translations_lang_idx on content_translations (language_code, status);

-- 58 Image / video SEO
create table if not exists media_seo_assets (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null default '',
  entity_id text not null default '',
  media_type text not null default 'image', -- image | video
  url text not null,
  alt_text text not null default '',
  caption text not null default '',
  width int not null default 0,
  height int not null default 0,
  duration_sec int not null default 0,
  thumbnail_url text not null default '',
  include_in_sitemap boolean not null default true,
  created_at timestamptz not null default now()
);

-- 59 Real-user performance (RUM)
create table if not exists rum_metrics (
  id text primary key default gen_random_uuid()::text,
  path text not null,
  template text not null default '',
  device text not null default 'unknown',
  region text not null default '',
  lcp_ms int not null default 0,
  cls_milli int not null default 0, -- CLS * 1000
  inp_ms int not null default 0,
  ttfb_ms int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists rum_metrics_path_idx on rum_metrics (path, created_at desc);

create table if not exists rum_alerts (
  id text primary key default gen_random_uuid()::text,
  path_prefix text not null,
  metric text not null,
  threshold int not null,
  observed int not null default 0,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- 60 SEO change-impact
create table if not exists seo_change_events (
  id text primary key default gen_random_uuid()::text,
  change_type text not null, -- deploy | migration | content | config
  reference text not null default '',
  summary text not null default '',
  metrics_before_json text not null default '{}',
  metrics_after_json text not null default '{}',
  impact_notes text not null default '',
  rolled_back boolean not null default false,
  created_at timestamptz not null default now()
);

-- 61 Snippet quality
create table if not exists snippet_quality (
  url text primary key,
  title text not null default '',
  meta_description text not null default '',
  impressions int not null default 0,
  clicks int not null default 0,
  ctr real not null default 0,
  issues_json text not null default '[]',
  updated_at timestamptz not null default now()
);

-- 62 URL migration / redirects
create table if not exists redirect_map (
  id text primary key default gen_random_uuid()::text,
  from_path text not null unique,
  to_path text not null,
  status_code int not null default 301,
  hits int not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists redirect_map_from_idx on redirect_map (from_path) where enabled = true;

create table if not exists redirect_chain_alerts (
  id text primary key default gen_random_uuid()::text,
  start_path text not null,
  chain_json text not null default '[]',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- 63 Search index synchronization
create table if not exists search_index_sync_queue (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null,
  entity_id text not null,
  action text not null default 'upsert', -- upsert | delete
  status text not null default 'pending',
  attempts int not null default 0,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  processed_at timestamptz
);
create index if not exists search_index_sync_pending_idx on search_index_sync_queue (status, created_at)
  where status = 'pending';

-- ── B. Ad tech (64–75) ──────────────────────────────────────────────────
create table if not exists ads_txt_audit_log (
  id text primary key default gen_random_uuid()::text,
  source text not null default 'ads.txt',
  line_count int not null default 0,
  valid_lines int not null default 0,
  issues_json text not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists sellers_json_cache (
  id text primary key default gen_random_uuid()::text,
  partner text not null,
  payload_json text not null default '{}',
  fetched_at timestamptz not null default now()
);

create table if not exists schain_config (
  id text primary key default gen_random_uuid()::text,
  asi text not null default '',
  sid text not null default '',
  hp int not null default 1,
  enabled boolean not null default true
);

create table if not exists consent_signal_tests (
  id text primary key default gen_random_uuid()::text,
  test_name text not null,
  passed boolean not null default false,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists gpp_signals (
  id text primary key default gen_random_uuid()::text,
  region text not null default '',
  signal text not null default '',
  enabled boolean not null default true
);

create table if not exists ad_inventory_scores (
  placement text primary key,
  viewability_score int not null default 50,
  ivt_risk int not null default 20,
  suitability int not null default 80,
  performance int not null default 70,
  policy int not null default 80,
  composite int not null default 60,
  updated_at timestamptz not null default now()
);

create table if not exists ad_fill_diagnostics (
  day date not null,
  placement text not null,
  eligible int not null default 0,
  requests int not null default 0,
  filled int not null default 0,
  rendered int not null default 0,
  viewable int not null default 0,
  revenue_cents int not null default 0,
  primary key (day, placement)
);

create table if not exists partner_inventory_rules (
  id text primary key default gen_random_uuid()::text,
  partner_key text not null,
  path_prefix text not null default '/',
  allow boolean not null default true,
  reason text not null default ''
);

create table if not exists ad_layout_incidents (
  id text primary key default gen_random_uuid()::text,
  placement text not null default '',
  issue_type text not null, -- latency | cls | density | compromised_tag
  detail text not null default '',
  status text not null default 'open', -- open | mitigated | closed
  created_at timestamptz not null default now()
);

create table if not exists ad_revenue_discrepancies (
  id text primary key default gen_random_uuid()::text,
  partner text not null,
  period_start date not null,
  period_end date not null,
  internal_cents int not null default 0,
  partner_cents int not null default 0,
  diff_cents int not null default 0,
  status text not null default 'open',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Direct campaign manager extends ad_campaigns (0070)
alter table ad_campaigns
  add column if not exists invoice_ref text not null default '',
  add column if not exists pacing_json text not null default '{}';

create table if not exists ad_incident_actions (
  id text primary key default gen_random_uuid()::text,
  incident_id text not null default '',
  action text not null, -- disable_tag | stop_campaign | quarantine_placement
  target text not null default '',
  actor_id text not null default '',
  created_at timestamptz not null default now()
);

-- ── C. Earnings / finance advanced (76–85) ──────────────────────────────
create table if not exists earnings_simulations (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  activity_json text not null default '{}',
  projected_cents int not null default 0,
  rules_snapshot_json text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists earnings_disputes (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  credit_ref text not null default '',
  amount_cents int not null default 0,
  reason text not null,
  evidence_json text not null default '[]',
  status text not null default 'open', -- open | under_review | upheld | denied
  decision_note text not null default '',
  decided_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists earnings_liability_forecast (
  day date primary key,
  pending_cents int not null default 0,
  expected_payout_cents int not null default 0,
  reserved_cents int not null default 0,
  notes text not null default ''
);

create table if not exists cohort_profitability (
  cohort_key text not null,
  period_month date not null,
  revenue_cents int not null default 0,
  cac_cents int not null default 0,
  payout_cents int not null default 0,
  retained_users int not null default 0,
  primary key (cohort_key, period_month)
);

create table if not exists revenue_recognition (
  id text primary key default gen_random_uuid()::text,
  period_month date not null,
  cash_received_cents int not null default 0,
  revenue_earned_cents int not null default 0,
  deferred_cents int not null default 0,
  refunds_cents int not null default 0,
  payable_cents int not null default 0,
  notes text not null default '',
  unique (period_month)
);

create table if not exists fx_rates (
  currency text not null,
  rate_to_kes numeric(18, 8) not null,
  as_of date not null default current_date,
  primary key (currency, as_of)
);

create table if not exists commission_rule_versions (
  id text primary key default gen_random_uuid()::text,
  rule_id text not null,
  version int not null,
  rate_bps int not null,
  snapshot_json text not null default '{}',
  effective_from timestamptz not null default now(),
  effective_to timestamptz,
  unique (rule_id, version)
);

create table if not exists financial_close_runs (
  id text primary key default gen_random_uuid()::text,
  period_month date not null,
  status text not null default 'open', -- open | reviewed | closed
  discrepancies_json text not null default '[]',
  approved_by text not null default '',
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists provider_reserves (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null,
  reason text not null default '',
  status text not null default 'held', -- held | released | applied
  created_at timestamptz not null default now(),
  released_at timestamptz
);

create table if not exists dual_approvals (
  id text primary key default gen_random_uuid()::text,
  action_type text not null,
  payload_json text not null default '{}',
  requested_by text not null,
  approved_by text not null default '',
  status text not null default 'pending', -- pending | approved | rejected
  created_at timestamptz not null default now(),
  decided_at timestamptz
);

-- ── D. UX / growth (86–95) ──────────────────────────────────────────────
create table if not exists personalization_experiments (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  surface text not null default 'homepage',
  status text not null default 'running',
  variants_json text not null default '[]',
  guardrails_json text not null default '{}',
  metrics_json text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists notification_preferences (
  user_id text primary key,
  email_enabled boolean not null default true,
  push_enabled boolean not null default false,
  inapp_enabled boolean not null default true,
  topics_json text not null default '{}',
  frequency text not null default 'normal', -- low | normal | high
  updated_at timestamptz not null default now()
);

create table if not exists user_entitlements (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  entitlement_key text not null,
  source text not null default 'subscription',
  active boolean not null default true,
  expires_at timestamptz,
  unique (user_id, entitlement_key)
);

create table if not exists recommendation_explanations (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  session_key text not null default '',
  recommended_type text not null,
  recommended_id text not null,
  explanation text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists lifecycle_automations (
  id text primary key default gen_random_uuid()::text,
  trigger_key text not null unique, -- onboarding | saved_search | renewal | reengage
  enabled boolean not null default true,
  config_json text not null default '{}',
  last_run_at timestamptz
);

insert into lifecycle_automations (trigger_key, enabled, config_json) values
  ('onboarding', true, '{"delay_hours":1}'),
  ('saved_search', true, '{}'),
  ('renewal', true, '{"days_before":3}'),
  ('reengage', true, '{"idle_days":14}')
on conflict (trigger_key) do nothing;

create table if not exists referral_fraud_events (
  id text primary key default gen_random_uuid()::text,
  referrer_id text not null default '',
  referred_id text not null default '',
  reason text not null,
  status text not null default 'flagged',
  created_at timestamptz not null default now()
);

create table if not exists experiment_guardrail_trips (
  id text primary key default gen_random_uuid()::text,
  experiment_id text not null,
  reason text not null,
  metric text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists privacy_requests (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  request_type text not null, -- export | delete
  status text not null default 'received', -- received | processing | completed | rejected
  detail text not null default '',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists a11y_audit_results (
  id text primary key default gen_random_uuid()::text,
  path text not null,
  score int not null default 0,
  issues_json text not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists service_health_snapshots (
  id text primary key default gen_random_uuid()::text,
  feature_key text not null,
  region text not null default 'global',
  availability_pct real not null default 100,
  latency_p95_ms int not null default 0,
  error_rate real not null default 0,
  queue_lag_sec int not null default 0,
  created_at timestamptz not null default now()
);

-- ── Control Plane (section 14) ──────────────────────────────────────────
create table if not exists control_plane_incidents (
  id text primary key default gen_random_uuid()::text,
  domain text not null, -- seo | ads | finance | growth | system
  severity text not null default 'medium',
  title text not null,
  detail text not null default '',
  owner text not null default '',
  status text not null default 'open', -- open | in_progress | resolved | verified
  evidence_json text not null default '[]',
  deadline date,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists control_plane_status_idx on control_plane_incidents (status, severity, created_at desc);

create table if not exists control_plane_alerts (
  id text primary key default gen_random_uuid()::text,
  source text not null,
  message text not null,
  severity text not null default 'info',
  acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);

insert into feature_flags (key, description, enabled, rollout_percent) values
  ('control_plane', 'Quality & Revenue Control Plane', true, 100),
  ('rum_monitoring', 'Real-user performance metrics', true, 100),
  ('multilingual_content', 'Content translations', true, 100),
  ('ad_tech_diagnostics', 'Ad fill, inventory, discrepancy tools', true, 100),
  ('earnings_disputes', 'User earnings dispute workflow', true, 100),
  ('privacy_orchestration', 'Export and deletion requests', true, 100)
on conflict (key) do nothing;
