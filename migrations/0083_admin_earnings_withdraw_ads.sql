-- Admin control: earnings switches, withdrawal frequency, user payment details, master ads

-- Global earnings master switches
alter table site_settings add column if not exists earnings_enabled boolean not null default true;
alter table site_settings add column if not exists earnings_social_enabled boolean not null default true;
alter table site_settings add column if not exists earnings_live_enabled boolean not null default true;
alter table site_settings add column if not exists earnings_reader_enabled boolean not null default true;
alter table site_settings add column if not exists earnings_delay_hours int not null default 24;

-- Withdrawal policy
alter table site_settings add column if not exists withdrawals_enabled boolean not null default true;
alter table site_settings add column if not exists withdraw_frequency text not null default 'weekly';
  -- daily | weekly | monthly | once (one lifetime until admin resets)
alter table site_settings add column if not exists withdraw_cooldown_hours int not null default 24;
  -- used when frequency = daily (or as extra cooldown)
alter table site_settings add column if not exists withdraw_min_cents int not null default 50000;
alter table site_settings add column if not exists withdraw_max_cents int not null default 5000000;
alter table site_settings add column if not exists withdraw_require_payment_details boolean not null default true;
alter table site_settings add column if not exists withdraw_auto_approve_under_cents int not null default 0;

-- Master ads (admin can enable all placement families)
alter table site_settings add column if not exists ads_master_enabled boolean not null default true;
alter table site_settings add column if not exists ads_home_enabled boolean not null default true;
alter table site_settings add column if not exists ads_article_enabled boolean not null default true;
alter table site_settings add column if not exists ads_rail_enabled boolean not null default true;
alter table site_settings add column if not exists ads_social_enabled boolean not null default true;
alter table site_settings add column if not exists ads_jobs_enabled boolean not null default true;
alter table site_settings add column if not exists ads_open_feed_enabled boolean not null default true;
alter table site_settings add column if not exists ads_live_enabled boolean not null default true;

-- User payment profile (structured + legacy text)
alter table profiles add column if not exists payment_method text not null default '';
  -- mpesa | airtel | bank | paypal | usdt | other
alter table profiles add column if not exists payment_details text not null default '';
alter table profiles add column if not exists payment_account_name text not null default '';
alter table profiles add column if not exists payment_phone text not null default '';
alter table profiles add column if not exists payment_bank_name text not null default '';
alter table profiles add column if not exists payment_bank_account text not null default '';
alter table profiles add column if not exists payment_extra text not null default '';
alter table profiles add column if not exists payment_updated_at timestamptz;
alter table profiles add column if not exists earnings_disabled boolean not null default false;
alter table profiles add column if not exists last_withdraw_at timestamptz;
alter table profiles add column if not exists withdraw_count int not null default 0;

create table if not exists user_withdraw_requests (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null,
  method text not null default '',
  details_json text not null default '{}',
  status text not null default 'pending', -- pending | approved | paid | rejected | cancelled
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  processed_by text not null default ''
);
create index if not exists user_withdraw_requests_user_idx
  on user_withdraw_requests (user_id, created_at desc);
create index if not exists user_withdraw_requests_status_idx
  on user_withdraw_requests (status, created_at desc);
