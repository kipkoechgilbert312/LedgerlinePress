-- Registration verification, profile gate, follows, fingerprint preference, strong auth

alter table site_settings add column if not exists require_email_verification boolean not null default true;
alter table site_settings add column if not exists require_phone_otp boolean not null default false;
alter table site_settings add column if not exists require_captcha boolean not null default true;
alter table site_settings add column if not exists captcha_provider text not null default 'turnstile'; -- turnstile | recaptcha | honeypot
alter table site_settings add column if not exists captcha_site_key text not null default '';
alter table site_settings add column if not exists captcha_secret_key text not null default '';
alter table site_settings add column if not exists sms_otp_enabled boolean not null default false;
alter table site_settings add column if not exists sms_api_url text not null default '';
alter table site_settings add column if not exists sms_api_key text not null default '';
alter table site_settings add column if not exists sms_sender_id text not null default 'LEDGERLINE';
alter table site_settings add column if not exists profile_auto_approve boolean not null default false;
alter table site_settings add column if not exists min_author_age int not null default 18;
alter table site_settings add column if not exists strong_password_required boolean not null default true;
alter table site_settings add column if not exists in_article_ads_enabled boolean not null default true;
alter table site_settings add column if not exists in_article_ads_every_n_blocks int not null default 3;

alter table profiles add column if not exists phone text not null default '';
alter table profiles add column if not exists phone_verified boolean not null default false;
alter table profiles add column if not exists email_verified_at timestamptz;
alter table profiles add column if not exists date_of_birth date;
alter table profiles add column if not exists short_bio text not null default '';
alter table profiles add column if not exists profile_complete boolean not null default false;
alter table profiles add column if not exists account_status text not null default 'pending_verification'
  check (account_status in (
    'pending_verification', 'pending_profile', 'pending_review', 'active', 'suspended', 'rejected'
  ));
alter table profiles add column if not exists display_name text not null default '';
alter table profiles add column if not exists avatar_url text not null default '';
alter table profiles add column if not exists fingerprint_login_enabled boolean not null default false;
alter table profiles add column if not exists webauthn_credentials jsonb not null default '[]';
alter table profiles add column if not exists social_provider text not null default '';
alter table profiles add column if not exists approved_at timestamptz;
alter table profiles add column if not exists approved_by text;

-- Upgrade an existing OTP table without deleting existing records
create table if not exists otp_codes (
  id text primary key,
  channel text not null check (channel in ('email', 'sms')),
  destination text not null,
  code_hash text not null,
  purpose text not null default 'verify',
  attempts int not null default 0,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table otp_codes add column if not exists channel text not null default 'sms';
alter table otp_codes add column if not exists destination text not null default '';
alter table otp_codes add column if not exists code_hash text not null default '';
alter table otp_codes add column if not exists consumed_at timestamptz;
update otp_codes set destination = phone where destination = '';
update otp_codes set consumed_at = used_at where consumed_at is null and used_at is not null;
create index if not exists otp_dest_idx on otp_codes (destination, purpose) where consumed_at is null;

create table if not exists author_follows (
  follower_id text not null,
  author_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, author_id)
);
create index if not exists author_follows_author_idx on author_follows (author_id);

-- username uniqueness helper (handle already often used)
create unique index if not exists profiles_handle_unique on profiles (handle) where handle <> '';
