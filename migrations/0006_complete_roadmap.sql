-- Complete remaining roadmap tables and columns

alter table articles add column if not exists seo_title text not null default '';
alter table articles add column if not exists seo_description text not null default '';
alter table articles add column if not exists is_premium boolean not null default false;
alter table articles add column if not exists scheduled_at timestamptz;
alter table articles add column if not exists correction_note text not null default '';
alter table articles add column if not exists assigned_editor text;
alter table articles add column if not exists embargo_until timestamptz;

create table if not exists article_versions (
  id text primary key,
  article_id text not null,
  user_id text,
  title text not null,
  dek text not null default '',
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists bookmarks (
  id text primary key,
  user_id text not null,
  article_id text not null,
  created_at timestamptz not null default now(),
  unique(user_id, article_id)
);

create table if not exists follows (
  id text primary key,
  user_id text not null,
  follow_type text not null,
  follow_key text not null,
  created_at timestamptz not null default now(),
  unique(user_id, follow_type, follow_key)
);

create table if not exists reading_history (
  id text primary key,
  user_id text not null,
  article_id text not null,
  progress_pct int not null default 0,
  last_read_at timestamptz not null default now(),
  unique(user_id, article_id)
);

create table if not exists notifications (
  id text primary key,
  user_id text not null,
  kind text not null default 'info',
  title text not null,
  body text not null default '',
  link text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists premium_subscriptions (
  id text primary key,
  user_id text not null,
  plan text not null,
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'active',
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists fraud_flags (
  id text primary key,
  user_id text,
  article_id text,
  flag_type text not null,
  detail text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists share_events (
  id text primary key,
  article_id text not null,
  user_id text,
  channel text not null default 'link',
  created_at timestamptz not null default now()
);

create table if not exists advertiser_accounts (
  id text primary key,
  org_name text not null,
  contact_email text not null,
  contact_phone text not null default '',
  balance_cents int not null default 0,
  status text not null default 'pending',
  min_deposit_cents int not null default 50000,
  created_at timestamptz not null default now()
);

create table if not exists notification_prefs (
  user_id text primary key,
  email_breaking boolean not null default true,
  email_earnings boolean not null default true,
  email_editorial boolean not null default true,
  push_enabled boolean not null default false,
  quiet_hours text not null default ''
);

alter table site_settings add column if not exists enable_premium boolean not null default false;
alter table site_settings add column if not exists premium_day_cents int not null default 5000;
alter table site_settings add column if not exists premium_week_cents int not null default 25000;
alter table site_settings add column if not exists premium_month_cents int not null default 80000;
alter table site_settings add column if not exists maintenance_mode boolean not null default false;
alter table site_settings add column if not exists maintenance_message text not null default 'The newsroom is briefly offline for maintenance. Please check back shortly.';
alter table site_settings add column if not exists system_version text not null default '1.0.0';
