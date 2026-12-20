-- 0072_publisher_finance_dashboards.sql
-- Publisher readiness / ad compliance, investor-grade dashboards (36–40),
-- double-entry finance & payment infrastructure (41–55).

-- ── Publisher Readiness Centre (ad partner approval prep) ────────────────
create table if not exists publisher_partners (
  id text primary key default gen_random_uuid()::text,
  partner_key text not null unique, -- adsense | ad_manager | direct | affiliate | other
  display_name text not null,
  requirements_url text not null default '',
  requirements_checked_at timestamptz,
  notes text not null default '',
  enabled boolean not null default true
);

insert into publisher_partners (partner_key, display_name, requirements_url) values
  ('adsense', 'Google AdSense', 'https://support.google.com/adsense/answer/48182'),
  ('ad_manager', 'Google Ad Manager', 'https://support.google.com/admanager'),
  ('direct', 'Direct advertisers', ''),
  ('affiliate', 'Affiliate networks', '')
on conflict (partner_key) do nothing;

create table if not exists publisher_readiness_checks (
  id text primary key default gen_random_uuid()::text,
  check_key text not null unique,
  category text not null, -- identity | legal | consent | ads | content | security | traffic | mobile | ownership
  title text not null,
  description text not null default '',
  severity text not null default 'required', -- required | recommended | partner_specific
  auto_scannable boolean not null default true
);

insert into publisher_readiness_checks (check_key, category, title, description, severity) values
  ('about_page', 'identity', 'Public About page', 'Operator identity visible on /about', 'required'),
  ('contact_page', 'identity', 'Working contact page', 'Contact form or channels on /contact', 'required'),
  ('privacy_policy', 'legal', 'Privacy policy', 'Data, cookies, ads, analytics disclosed', 'required'),
  ('terms_of_service', 'legal', 'Terms of service', 'Acceptable use, payments, refunds', 'required'),
  ('cookie_consent', 'consent', 'Cookie consent', 'Consent UI for relevant jurisdictions', 'required'),
  ('ad_labeling', 'ads', 'Advertising transparency', 'Ads and sponsorships clearly labelled', 'required'),
  ('ads_txt', 'ads', 'ads.txt present', 'Valid publisher authorization file', 'required'),
  ('app_ads_txt', 'ads', 'app-ads.txt', 'Where app inventory exists', 'recommended'),
  ('https', 'security', 'HTTPS only', 'Public URLs use HTTPS', 'required'),
  ('no_malware', 'security', 'No compromised pages', 'No known malicious scripts', 'required'),
  ('content_moderation', 'content', 'UGC moderation', 'User content moderated', 'required'),
  ('restricted_content', 'content', 'Restricted content review', 'Policy-sensitive pages flagged', 'required'),
  ('ad_placement', 'ads', 'Safe ad placement', 'No deceptive or accidental-click layouts', 'required'),
  ('domain_ownership', 'ownership', 'Domain verification', 'Site ownership verifiable', 'required'),
  ('mobile_usable', 'mobile', 'Mobile usability', 'Responsive public templates', 'required'),
  ('traffic_integrity', 'traffic', 'Traffic quality signals', 'Invalid traffic detection active', 'recommended'),
  ('robots_private', 'security', 'Private routes blocked', 'Desk/API not indexed', 'required')
on conflict (check_key) do nothing;

create table if not exists publisher_readiness_results (
  id text primary key default gen_random_uuid()::text,
  check_key text not null,
  partner_key text not null default 'global',
  status text not null default 'unknown', -- pass | fail | warn | unknown | manual
  detail text not null default '',
  evidence_url text not null default '',
  scanned_at timestamptz not null default now(),
  remediated_at timestamptz,
  owner text not null default '',
  unique (check_key, partner_key)
);

create table if not exists publisher_readiness_runs (
  id text primary key default gen_random_uuid()::text,
  triggered_by text not null default 'system',
  partner_key text not null default 'global',
  pass_count int not null default 0,
  fail_count int not null default 0,
  warn_count int not null default 0,
  score int not null default 0,
  report_json text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists publisher_partner_status (
  partner_key text primary key,
  local_score int not null default 0,
  application_status text not null default 'not_applied', -- not_applied | pending | approved | rejected | appealed
  partner_status_note text not null default '',
  last_application_at timestamptz,
  last_decision_at timestamptz,
  history_json text not null default '[]',
  updated_at timestamptz not null default now()
);

-- Never fabricate partner approval: application_status is operational only.

create table if not exists restricted_content_flags (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null,
  entity_id text not null,
  path text not null default '',
  reason text not null,
  severity text not null default 'review',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- ── Double-entry financial ledger (41+) ─────────────────────────────────
create table if not exists fin_accounts (
  id text primary key, -- e.g. cash_mpesa, liability_user_wallet, revenue_ads, expense_payout
  name text not null,
  account_type text not null, -- asset | liability | equity | revenue | expense
  currency text not null default 'KES',
  enabled boolean not null default true
);

insert into fin_accounts (id, name, account_type) values
  ('asset_mpesa', 'M-Pesa clearing', 'asset'),
  ('asset_paypal', 'PayPal clearing', 'asset'),
  ('asset_bank', 'Bank clearing', 'asset'),
  ('liability_user_available', 'User wallet available', 'liability'),
  ('liability_user_pending', 'User wallet pending', 'liability'),
  ('liability_user_reserved', 'User wallet reserved', 'liability'),
  ('revenue_ads', 'Advertising revenue', 'revenue'),
  ('revenue_subscriptions', 'Subscription revenue', 'revenue'),
  ('revenue_leads', 'Lead marketplace revenue', 'revenue'),
  ('revenue_commissions', 'Platform commissions', 'revenue'),
  ('revenue_jobs', 'Job products revenue', 'revenue'),
  ('expense_payouts', 'User payouts', 'expense'),
  ('expense_refunds', 'Refunds', 'expense'),
  ('expense_payment_fees', 'Payment provider fees', 'expense')
on conflict (id) do nothing;

create table if not exists fin_journal_entries (
  id text primary key default gen_random_uuid()::text,
  entry_date date not null default current_date,
  memo text not null default '',
  source_type text not null default '', -- payment | payout | refund | commission | adjustment | subscription
  source_id text not null default '',
  idempotency_key text not null unique,
  created_by text not null default 'system',
  created_at timestamptz not null default now()
);
create index if not exists fin_journal_source_idx on fin_journal_entries (source_type, source_id);

create table if not exists fin_journal_lines (
  id text primary key default gen_random_uuid()::text,
  entry_id text not null references fin_journal_entries(id),
  account_id text not null,
  debit_cents int not null default 0,
  credit_cents int not null default 0,
  currency text not null default 'KES',
  user_id text not null default '',
  meta_json text not null default '{}'
);
create index if not exists fin_lines_entry_idx on fin_journal_lines (entry_id);
create index if not exists fin_lines_account_idx on fin_journal_lines (account_id);
create index if not exists fin_lines_user_idx on fin_journal_lines (user_id) where user_id <> '';

-- ── Unified wallet (45) ─────────────────────────────────────────────────
create table if not exists user_wallets (
  user_id text primary key,
  available_cents int not null default 0,
  pending_cents int not null default 0,
  reserved_cents int not null default 0,
  withdrawn_cents int not null default 0,
  currency text not null default 'KES',
  updated_at timestamptz not null default now()
);

create table if not exists wallet_ledger (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  kind text not null, -- credit | debit | reserve | release | withdraw | adjust
  amount_cents int not null,
  balance_available_after int not null default 0,
  balance_pending_after int not null default 0,
  reason text not null default '',
  source_type text not null default '',
  source_id text not null default '',
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists wallet_ledger_user_idx on wallet_ledger (user_id, created_at desc);

-- ── Payment reconciliation (42–44) ──────────────────────────────────────
create table if not exists payment_intents (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  provider text not null, -- mpesa | paypal | stripe | manual
  amount_cents int not null,
  currency text not null default 'KES',
  purpose text not null default '',
  status text not null default 'created', -- created | pending | succeeded | failed | cancelled | refunded
  provider_ref text not null default '',
  idempotency_key text not null unique,
  failure_reason text not null default '',
  metadata_json text not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists payment_intents_user_idx on payment_intents (user_id, created_at desc);
create index if not exists payment_intents_provider_ref_idx on payment_intents (provider, provider_ref);

create table if not exists payment_reconciliations (
  id text primary key default gen_random_uuid()::text,
  intent_id text not null default '',
  provider text not null,
  provider_ref text not null default '',
  internal_amount_cents int not null default 0,
  provider_amount_cents int not null default 0,
  match_status text not null default 'unmatched', -- matched | amount_mismatch | missing_internal | missing_provider
  detail text not null default '',
  created_at timestamptz not null default now()
);

-- ── Payout risk & lifecycle (47–48) ─────────────────────────────────────
create table if not exists payout_risk_rules (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  min_balance_cents int not null default 0,
  max_daily_cents int not null default 0,
  require_verified boolean not null default true,
  require_min_account_age_days int not null default 0,
  enabled boolean not null default true
);

insert into payout_risk_rules (id, name, min_balance_cents, max_daily_cents, require_verified, require_min_account_age_days)
values ('default-payout-risk', 'Default payout risk', 50000, 50000000, true, 7)
on conflict (id) do nothing;

create table if not exists payout_lifecycle (
  payout_id text primary key,
  status text not null default 'requested', -- requested | processing | paid | failed | returned | reversed
  provider_ref text not null default '',
  risk_score int not null default 0,
  risk_flags text not null default '[]',
  updated_at timestamptz not null default now(),
  history_json text not null default '[]'
);

-- ── Refunds & disputes (49) ─────────────────────────────────────────────
create table if not exists refund_disputes (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  payment_intent_id text not null default '',
  amount_cents int not null,
  currency text not null default 'KES',
  reason text not null default '',
  status text not null default 'open', -- open | evidence | approved | denied | reversed
  evidence_json text not null default '[]',
  decision_note text not null default '',
  decided_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Financial audit trail (55) ──────────────────────────────────────────
create table if not exists fin_audit_log (
  id text primary key default gen_random_uuid()::text,
  actor_id text not null default 'system',
  action text not null,
  entity_type text not null,
  entity_id text not null default '',
  before_json text not null default '',
  after_json text not null default '',
  reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists fin_audit_created_idx on fin_audit_log (created_at desc);

-- ── Anomaly detection (52) ──────────────────────────────────────────────
create table if not exists fin_anomalies (
  id text primary key default gen_random_uuid()::text,
  anomaly_type text not null, -- duplicate_credit | unusual_withdrawal | reconciliation_gap | suspicious_account
  severity text not null default 'medium',
  detail text not null default '',
  entity_type text not null default '',
  entity_id text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- ── Subscription lifecycle (53) ─────────────────────────────────────────
create table if not exists subscription_lifecycle_events (
  id text primary key default gen_random_uuid()::text,
  subscription_id text not null,
  user_id text not null,
  event_type text not null, -- created | renewed | failed | cancelled | upgraded | downgraded | entitlement_granted | entitlement_revoked
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists sub_life_user_idx on subscription_lifecycle_events (user_id, created_at desc);

-- ── Payment provider failover config (54) ───────────────────────────────
create table if not exists payment_provider_routes (
  id text primary key default gen_random_uuid()::text,
  purpose text not null, -- stk | payout | card | paypal
  primary_provider text not null,
  failover_provider text not null default '',
  enabled boolean not null default true,
  unique (purpose)
);

insert into payment_provider_routes (id, purpose, primary_provider, failover_provider) values
  ('route-stk', 'stk', 'mpesa', ''),
  ('route-payout', 'payout', 'mpesa', 'paypal'),
  ('route-paypal', 'paypal', 'paypal', '')
on conflict (purpose) do nothing;

-- ── Executive / command metrics snapshots (39) ──────────────────────────
create table if not exists exec_metrics_daily (
  day date primary key,
  revenue_cents int not null default 0,
  refunds_cents int not null default 0,
  payouts_cents int not null default 0,
  new_users int not null default 0,
  active_users int not null default 0,
  ad_revenue_cents int not null default 0,
  payment_failures int not null default 0,
  open_disputes int not null default 0,
  system_errors int not null default 0,
  notes text not null default ''
);

-- ── Homepage personalization experiments (36) ───────────────────────────
create table if not exists homepage_experiments (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  status text not null default 'running',
  variants_json text not null default '[]',
  metrics_json text not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists user_recent_views (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  session_key text not null default '',
  entity_type text not null,
  entity_id text not null,
  path text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists user_recent_views_user_idx on user_recent_views (user_id, created_at desc);

-- ── Support tickets for unified dashboard (37) ──────────────────────────
create table if not exists support_tickets (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  subject text not null,
  body text not null default '',
  status text not null default 'open', -- open | pending | resolved | closed
  priority text not null default 'normal',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Site settings for readiness
alter table site_settings
  add column if not exists publisher_readiness_enabled boolean not null default true,
  add column if not exists adsense_pub_id text not null default '',
  add column if not exists app_ads_txt text not null default '',
  add column if not exists financial_ledger_enabled boolean not null default true;

insert into feature_flags (key, description, enabled, rollout_percent) values
  ('publisher_readiness', 'Ad partner readiness scanner and evidence reports', true, 100),
  ('fin_double_entry', 'Double-entry journal and wallet', true, 100),
  ('exec_command_centre', 'Executive metrics dashboard', true, 100),
  ('unified_user_dashboard', 'Single user hub for account activity', true, 100)
on conflict (key) do nothing;
