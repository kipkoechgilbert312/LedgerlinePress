-- ============================================================
-- 0207 Affiliate & Referral Network (partner programme)
-- Central engine for referral links, attribution, commissions,
-- news-reading rewards, multi-service events, withdrawals.
-- Additive / idempotent. Integer minor units (KES cents).
-- ============================================================

-- Programme settings (extend site_settings)
alter table site_settings add column if not exists affiliate_network_enabled boolean not null default false;
alter table site_settings add column if not exists affiliate_approval_mode text not null default 'manual';
alter table site_settings add column if not exists affiliate_attribution_window_days int not null default 30;
alter table site_settings add column if not exists affiliate_attribution_model text not null default 'first_touch';
alter table site_settings add column if not exists affiliate_hold_period_days int not null default 7;
alter table site_settings add column if not exists affiliate_withdrawal_min_cents int not null default 50000;
alter table site_settings add column if not exists affiliate_currency text not null default 'KES';
alter table site_settings add column if not exists affiliate_terms_version text not null default '1.0';
alter table site_settings add column if not exists affiliate_self_referral_blocked boolean not null default true;
alter table site_settings add column if not exists affiliate_recent_account_days int not null default 7;
alter table site_settings add column if not exists affiliate_news_budget_cents_monthly int not null default 5000000;
alter table site_settings add column if not exists affiliate_payment_provider text not null default 'manual_mpesa';
alter table site_settings add column if not exists affiliate_mpesa_consumer_key text not null default '';
alter table site_settings add column if not exists affiliate_mpesa_consumer_secret text not null default '';
alter table site_settings add column if not exists affiliate_mpesa_shortcode text not null default '';
alter table site_settings add column if not exists affiliate_mpesa_passkey text not null default '';
alter table site_settings add column if not exists affiliate_mpesa_env text not null default 'sandbox';
alter table site_settings add column if not exists affiliate_paypal_client_id text not null default '';
alter table site_settings add column if not exists affiliate_paypal_client_secret text not null default '';
alter table site_settings add column if not exists affiliate_bank_instructions text not null default '';

-- Affiliates (partner accounts)
create table if not exists affiliates (
  id text primary key,
  user_id text not null unique,
  public_code text not null unique,
  status text not null default 'pending',
  display_name text not null default '',
  contact_email text not null default '',
  payout_method text not null default 'mpesa',
  payout_details_json text not null default '{}',
  terms_version text not null default '1.0',
  approved_at timestamptz,
  approved_by text not null default '',
  rejection_reason text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_affiliates_status on affiliates(status);
create index if not exists idx_affiliates_user on affiliates(user_id);
create index if not exists idx_affiliates_code on affiliates(public_code);

-- Campaign / custom links (aff_network_* avoids collision with product affiliate_links from 0009)
create table if not exists aff_network_links (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  code text not null unique,
  destination_path text not null default '/',
  campaign_name text not null default 'default',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_aff_network_links_aff on aff_network_links(affiliate_id);

create table if not exists aff_network_clicks (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  link_id text references aff_network_links(id) on delete set null,
  click_token_hash text not null,
  campaign text not null default '',
  referrer_host text not null default '',
  landing_path text not null default '/',
  ip_hash text not null default '',
  user_agent_hash text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_aff_network_clicks_aff on aff_network_clicks(affiliate_id, created_at desc);
create index if not exists idx_aff_network_clicks_token on aff_network_clicks(click_token_hash);
create index if not exists idx_aff_network_clicks_created on aff_network_clicks(created_at desc);

create table if not exists affiliate_referrals (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  referred_user_id text not null,
  click_id text references aff_network_clicks(id) on delete set null,
  attribution_method text not null default 'first_touch',
  attributed_at timestamptz not null default now(),
  unique (referred_user_id)
);
create index if not exists idx_affiliate_referrals_aff on affiliate_referrals(affiliate_id);
create index if not exists idx_affiliate_referrals_user on affiliate_referrals(referred_user_id);

create table if not exists affiliate_commission_rules (
  id text primary key,
  event_type text not null,
  service text not null default 'platform',
  name text not null,
  reward_type text not null default 'fixed',
  amount_or_rate numeric(12,4) not null default 0,
  currency text not null default 'KES',
  base_definition text not null default 'eligible_net',
  per_user_limit int not null default 0,
  per_affiliate_daily_limit int not null default 0,
  per_affiliate_monthly_limit int not null default 0,
  programme_monthly_budget_cents int not null default 0,
  min_qualifying_value_cents int not null default 0,
  hold_period_days int not null default 7,
  approval_mode text not null default 'auto',
  enabled boolean not null default true,
  effective_from timestamptz not null default now(),
  effective_to timestamptz,
  version int not null default 1,
  refund_policy text not null default 'reverse',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists idx_affiliate_rules_event_service_v
  on affiliate_commission_rules(event_type, service, version);
create index if not exists idx_affiliate_rules_enabled on affiliate_commission_rules(enabled, event_type);

create table if not exists aff_network_conversions (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  referred_user_id text,
  event_type text not null,
  service text not null default 'platform',
  source_transaction_id text not null default '',
  idempotency_key text not null unique,
  eligible_base_cents bigint not null default 0,
  status text not null default 'recorded',
  evidence_json text not null default '{}',
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists idx_aff_network_conversions_aff on aff_network_conversions(affiliate_id, created_at desc);
create index if not exists idx_aff_network_conversions_user on aff_network_conversions(referred_user_id);
create index if not exists idx_aff_network_conversions_source on aff_network_conversions(source_transaction_id);

create table if not exists aff_network_commissions (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  conversion_id text not null references aff_network_conversions(id) on delete cascade,
  rule_id text not null references affiliate_commission_rules(id),
  rule_version int not null default 1,
  amount_cents bigint not null,
  currency text not null default 'KES',
  status text not null default 'pending',
  approved_at timestamptz,
  available_at timestamptz,
  reversed_at timestamptz,
  reversal_reason text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_aff_network_commissions_aff on aff_network_commissions(affiliate_id, status, created_at desc);
create index if not exists idx_aff_network_commissions_status on aff_network_commissions(status);
create unique index if not exists idx_aff_network_commissions_conversion_rule
  on aff_network_commissions(conversion_id, rule_id);

create table if not exists affiliate_reading_events (
  id text primary key,
  user_id text not null,
  article_id text not null,
  affiliate_referral_id text references affiliate_referrals(id) on delete set null,
  engagement_seconds int not null default 0,
  scroll_depth_pct int not null default 0,
  qualifying boolean not null default false,
  reward_claimed boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists idx_affiliate_reading_user_article_day
  on affiliate_reading_events(user_id, article_id, ((created_at AT TIME ZONE 'UTC')::date));
create index if not exists idx_affiliate_reading_aff on affiliate_reading_events(affiliate_referral_id) where qualifying = true;

create table if not exists affiliate_withdrawals (
  id text primary key,
  affiliate_id text not null references affiliates(id) on delete cascade,
  amount_cents bigint not null,
  currency text not null default 'KES',
  payout_method text not null default 'mpesa',
  payout_details_json text not null default '{}',
  status text not null default 'requested',
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default '',
  rejection_reason text not null default '',
  reserved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_affiliate_withdrawals_aff on affiliate_withdrawals(affiliate_id, status);

create table if not exists affiliate_payouts (
  id text primary key,
  withdrawal_id text not null references affiliate_withdrawals(id) on delete cascade,
  payment_reference text not null default '',
  amount_cents bigint not null,
  currency text not null default 'KES',
  status text not null default 'recorded',
  paid_at timestamptz,
  processed_by text not null default '',
  provider text not null default 'manual',
  provider_response_json text not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists idx_affiliate_payouts_wd on affiliate_payouts(withdrawal_id);

create table if not exists affiliate_fraud_flags (
  id text primary key,
  affiliate_id text references affiliates(id) on delete set null,
  referred_user_id text,
  conversion_id text,
  reason_code text not null,
  status text not null default 'open',
  details_json text not null default '{}',
  reviewed_by text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_affiliate_fraud_status on affiliate_fraud_flags(status);

create table if not exists affiliate_audit_log (
  id text primary key,
  actor_user_id text not null default '',
  action text not null,
  target_type text not null default '',
  target_id text not null default '',
  before_summary text not null default '',
  after_summary text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_affiliate_audit_created on affiliate_audit_log(created_at desc);
create index if not exists idx_affiliate_audit_actor on affiliate_audit_log(actor_user_id);

create table if not exists affiliate_marketing_assets (
  id text primary key,
  title text not null,
  asset_type text not null default 'banner',
  url_or_content text not null default '',
  dimensions text not null default '',
  status text not null default 'approved',
  created_at timestamptz not null default now()
);

-- Seed default commission rules (disabled until admin enables)
insert into affiliate_commission_rules (
  id, event_type, service, name, reward_type, amount_or_rate, hold_period_days, enabled, version
) values
  ('rule_account_verified', 'account_verified', 'platform', 'Verified new account', 'fixed', 10000, 7, false, 1),
  ('rule_reader_milestone', 'qualifying_reader_milestone', 'news', 'Qualifying news readership', 'fixed', 500, 3, false, 1),
  ('rule_premium_sub', 'premium_subscription', 'platform', 'Premium subscription', 'percentage', 10.00, 14, false, 1),
  ('rule_job_seeker', 'job_seeker_registration', 'careerbridge', 'Job seeker registration', 'fixed', 5000, 7, false, 1),
  ('rule_employer', 'employer_registration', 'careerbridge', 'Employer registration', 'fixed', 15000, 14, false, 1),
  ('rule_paid_listing', 'paid_job_listing', 'careerbridge', 'Paid job listing', 'percentage', 15.00, 14, false, 1),
  ('rule_organizer', 'event_organizer_registration', 'eventshub', 'Event organizer registration', 'fixed', 10000, 7, false, 1),
  ('rule_event_pub', 'approved_event_publication', 'eventshub', 'Approved event publication', 'fixed', 5000, 7, false, 1),
  ('rule_ticket', 'ticket_paid', 'eventshub', 'Ticket purchase', 'percentage', 8.00, 14, false, 1),
  ('rule_classified', 'paid_classified_listing', 'sokohub', 'Paid classified listing', 'percentage', 12.00, 14, false, 1),
  ('rule_skill', 'skillmarket_purchase', 'skillmarket', 'SkillMarket purchase', 'percentage', 10.00, 14, false, 1),
  ('rule_ad', 'advertising_purchase', 'advertise', 'Advertising purchase', 'percentage', 10.00, 14, false, 1)
on conflict do nothing;

insert into role_permissions (role_id, permission_key, allowed) values
  ('admin', 'manage_affiliates', true),
  ('super_admin', 'manage_affiliates', true),
  ('marketer', 'manage_affiliates', true),
  ('accountant', 'manage_affiliates', true)
on conflict (role_id, permission_key) do nothing;
