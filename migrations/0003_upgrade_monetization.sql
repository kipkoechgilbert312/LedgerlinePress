-- Ledgerline major upgrade: multi-ad, sponsored ads, auto-payouts, quality pipeline,
-- partnerships, payment locks, relative times, highlights/trending, full admin config.

alter table site_settings add column if not exists min_words int not null default 150;
alter table site_settings add column if not exists max_words int not null default 5000;
alter table site_settings add column if not exists allow_videos boolean not null default true;
alter table site_settings add column if not exists auto_approve_threshold int not null default 85;
alter table site_settings add column if not exists banned_words text not null default '';
alter table site_settings add column if not exists politics_fresh_hours int not null default 72;
alter table site_settings add column if not exists payment_edit_days text not null default '1-7';
alter table site_settings add column if not exists payment_edit_once_per_month boolean not null default true;
alter table site_settings add column if not exists require_phone_otp boolean not null default false;
alter table site_settings add column if not exists require_email_verify boolean not null default true;
alter table site_settings add column if not exists logo_url text not null default '/logo.png';
alter table site_settings add column if not exists rotation_enabled boolean not null default true;
alter table site_settings add column if not exists rotation_minutes int not null default 30;

-- M-Pesa / PayPal (admin editable)
alter table site_settings add column if not exists mpesa_enabled boolean not null default false;
alter table site_settings add column if not exists mpesa_consumer_key text not null default '';
alter table site_settings add column if not exists mpesa_consumer_secret text not null default '';
alter table site_settings add column if not exists mpesa_shortcode text not null default '';
alter table site_settings add column if not exists mpesa_initiator text not null default '';
alter table site_settings add column if not exists mpesa_security_credential text not null default '';
alter table site_settings add column if not exists mpesa_passkey text not null default '';
alter table site_settings add column if not exists mpesa_env text not null default 'sandbox';
alter table site_settings add column if not exists paypal_enabled boolean not null default false;
alter table site_settings add column if not exists paypal_client_id text not null default '';
alter table site_settings add column if not exists paypal_client_secret text not null default '';
alter table site_settings add column if not exists paypal_mode text not null default 'sandbox';
alter table site_settings add column if not exists plagiarism_api_key text not null default '';
alter table site_settings add column if not exists plagiarism_provider text not null default 'heuristic';
alter table site_settings add column if not exists ad_networks text not null default '[]';

alter table profiles add column if not exists phone text not null default '';
alter table profiles add column if not exists phone_verified boolean not null default false;
alter table profiles add column if not exists payment_updated_at timestamptz;
alter table profiles add column if not exists last_payment_edit_period text not null default '';

alter table articles add column if not exists originality_score int not null default 0;
alter table articles add column if not exists quality_score int not null default 0;
alter table articles add column if not exists word_count int not null default 0;
alter table articles add column if not exists has_video boolean not null default false;
alter table articles add column if not exists video_url text not null default '';
alter table articles add column if not exists quality_report text not null default '';
alter table articles add column if not exists auto_approved boolean not null default false;
alter table articles add column if not exists is_politics boolean not null default false;
alter table articles add column if not exists event_date date;
alter table articles add column if not exists highlight boolean not null default false;
alter table articles add column if not exists trending_score int not null default 0;

create table if not exists sponsored_ads (
  id text primary key,
  organization text not null,
  contact_email text not null,
  contact_phone text not null default '',
  title text not null,
  body text not null default '',
  image_url text not null default '',
  target_url text not null default '',
  placement text not null default 'between_posts',
  status text not null default 'pending',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  impressions int not null default 0,
  clicks int not null default 0,
  created_by text,
  reviewed_by text,
  review_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists partners (
  id text primary key,
  name text not null,
  website text not null default '',
  feed_url text not null,
  attribution text not null default '',
  enabled boolean not null default true,
  last_pulled_at timestamptz,
  pull_interval_minutes int not null default 60,
  created_at timestamptz not null default now()
);

create table if not exists partner_stories (
  id text primary key,
  partner_id text not null references partners (id) on delete cascade,
  external_id text not null,
  title text not null,
  dek text not null default '',
  body text not null default '',
  url text not null,
  image_url text not null default '',
  published_at timestamptz,
  category text not null default 'world',
  status text not null default 'imported',
  created_at timestamptz not null default now(),
  unique (partner_id, external_id)
);

create table if not exists payout_attempts (
  id text primary key,
  payout_id text,
  user_id text not null,
  method text not null,
  amount_cents int not null,
  destination text not null,
  provider_ref text not null default '',
  status text not null default 'pending',
  raw_request text not null default '',
  raw_response text not null default '',
  error_message text not null default '',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists otp_codes (
  id text primary key,
  phone text not null,
  code text not null,
  purpose text not null default 'login',
  attempts int not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists quality_checks (
  id text primary key,
  article_id text not null,
  stage text not null,
  word_count int not null,
  originality_score int not null default 0,
  issues text not null default '[]',
  passed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Article photos (1-3 as set by admin)
alter table articles add column if not exists photos text not null default '[]'; -- JSON array of URLs
alter table site_settings add column if not exists max_photos int not null default 3;

-- Admin receiving accounts for sponsored ads
alter table site_settings add column if not exists receive_mpesa_till text not null default '';
alter table site_settings add column if not exists receive_mpesa_paybill text not null default '';
alter table site_settings add column if not exists receive_mpesa_account text not null default '';
alter table site_settings add column if not exists receive_bank_name text not null default '';
alter table site_settings add column if not exists receive_bank_account text not null default '';
alter table site_settings add column if not exists receive_bank_branch text not null default '';
alter table site_settings add column if not exists receive_paypal_email text not null default '';

-- Earnings reflection schedule
alter table site_settings add column if not exists earnings_reflect_hours int not null default 24;
alter table site_settings add column if not exists earnings_reflect_time text not null default '06:00';

-- Writing competitions
create table if not exists competitions (
  id text primary key,
  title text not null,
  description text not null default '',
  topic text not null,
  reward_cents int not null default 0,
  currency text not null default 'KES',
  max_winners int not null default 3,
  status text not null default 'draft' check (status in ('draft', 'open', 'closed', 'judged')),
  starts_at timestamptz,
  ends_at timestamptz,
  visible_to_authors boolean not null default false,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists competition_entries (
  id text primary key,
  competition_id text not null references competitions (id) on delete cascade,
  article_id text not null references articles (id) on delete cascade,
  user_id text not null,
  rank int,
  reward_cents int not null default 0,
  created_at timestamptz not null default now(),
  unique (competition_id, article_id)
);

-- Site analytics (daily visits + locations)
create table if not exists site_visits (
  id text primary key,
  visitor_key text not null,
  path text not null default '/',
  country text not null default '',
  region text not null default '',
  city text not null default '',
  user_agent text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists site_visits_day_idx on site_visits (((created_at AT TIME ZONE 'UTC')::date));

-- Failed payment claims (screenshot + message)
create table if not exists payment_claims (
  id text primary key,
  user_id text,
  email text not null default '',
  phone text not null default '',
  amount_cents int not null default 0,
  method text not null default '',
  transaction_code text not null default '',
  screenshot_url text not null default '',
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected', 'funded')),
  admin_note text not null default '',
  created_at timestamptz not null default now()
);

-- Security / hacking attempt log
create table if not exists security_events (
  id text primary key,
  event_type text not null, -- login_fail, rate_limit, sql_probe, etc.
  ip text not null default '',
  path text not null default '',
  detail text not null default '',
  email_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- Sponsored advertiser accounts
create table if not exists advertiser_accounts (
  id text primary key,
  organization text not null,
  contact_email text not null,
  contact_phone text not null default '',
  balance_cents int not null default 0,
  min_deposit_cents int not null default 50000,
  status text not null default 'pending',
  user_id text,
  created_at timestamptz not null default now()
);

-- Article lock: once pending/approved cannot edit unless rejected
-- (enforced in application logic)

-- Maintenance mode + system notes
alter table site_settings add column if not exists maintenance_mode boolean not null default false;
alter table site_settings add column if not exists maintenance_message text not null default 'The newsroom is briefly offline for maintenance. Please check back shortly.';
alter table site_settings add column if not exists system_version text not null default '1.0.0';
