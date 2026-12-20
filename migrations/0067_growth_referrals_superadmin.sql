-- ============================================================
-- 0067 Growth: viral shares, two-sided referrals, SEO pages,
-- dashboard feature flags, super-admin role limits
-- ============================================================

-- Super admin can limit what each admin/staff role may do
create table if not exists role_permissions (
  role_id text not null,
  permission_key text not null, -- e.g. manage_users | manage_payments | manage_content | manage_staff | view_analytics | manage_settings
  allowed boolean not null default true,
  updated_by text not null default '',
  updated_at timestamptz not null default now(),
  primary key (role_id, permission_key)
);

insert into role_permissions (role_id, permission_key, allowed) values
  ('super_admin', 'manage_everything', true),
  ('super_admin', 'manage_staff', true),
  ('super_admin', 'limit_roles', true),
  ('super_admin', 'manage_settings', true),
  ('super_admin', 'manage_payments', true),
  ('super_admin', 'manage_users', true),
  ('super_admin', 'manage_content', true),
  ('super_admin', 'view_analytics', true),
  ('admin', 'manage_staff', true),
  ('admin', 'manage_settings', true),
  ('admin', 'manage_payments', true),
  ('admin', 'manage_users', true),
  ('admin', 'manage_content', true),
  ('admin', 'view_analytics', true),
  ('admin', 'limit_roles', false),
  ('editor', 'manage_content', true),
  ('editor', 'view_analytics', true),
  ('accountant', 'manage_payments', true),
  ('accountant', 'view_analytics', true),
  ('support', 'manage_users', true),
  ('marketer', 'view_analytics', true),
  ('marketer', 'manage_affiliates', true)
on conflict (role_id, permission_key) do nothing;

-- Per-user overrides (super admin can strip a specific admin's powers)
create table if not exists user_permission_overrides (
  user_id text not null,
  permission_key text not null,
  allowed boolean not null default false,
  note text not null default '',
  set_by text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, permission_key)
);

-- Dashboard feature registry: admin enables modules per dashboard type
create table if not exists dashboard_features (
  dashboard_key text not null, -- desk | space | community_creator | referral | employer | staff | reader_earn
  feature_key text not null,   -- editors | analytics | payouts | messaging | ...
  label text not null default '',
  enabled boolean not null default true,
  config_json text not null default '{}',
  sort_order int not null default 100,
  updated_at timestamptz not null default now(),
  primary key (dashboard_key, feature_key)
);

insert into dashboard_features (dashboard_key, feature_key, label, enabled, sort_order) values
  ('desk', 'editors', 'Content editors', true, 10),
  ('desk', 'analytics', 'Analytics', true, 20),
  ('desk', 'payroll', 'Payroll', true, 30),
  ('desk', 'community', 'Community moderation', true, 40),
  ('space', 'editors', 'Invite space editors', false, 10),
  ('space', 'stats', 'Listing stats', true, 20),
  ('space', 'videos', 'Short videos', false, 30),
  ('space', 'earn', 'Space earnings', false, 40),
  ('community_creator', 'analytics', 'Creator analytics', true, 10),
  ('community_creator', 'payouts', 'Payout settings', true, 20),
  ('community_creator', 'hashtags', 'Hashtag follows', true, 30),
  ('referral', 'stats', 'Referral stats', true, 10),
  ('referral', 'payouts', 'Referral earnings', true, 20),
  ('referral', 'share_kit', 'Share kit', true, 30),
  ('reader_earn', 'withdraw', 'Withdraw', true, 10),
  ('reader_earn', 'invite', 'Invite friends', true, 20),
  ('employer', 'jobs', 'Job postings', true, 10),
  ('employer', 'applicants', 'Applicants', true, 20)
on conflict (dashboard_key, feature_key) do nothing;

-- Viral share events (WhatsApp, TikTok, FB, IG, X, copy)
alter table share_events add column if not exists entity_type text not null default 'article';
alter table share_events add column if not exists entity_id text not null default '';
alter table share_events add column if not exists sharer_user_id text not null default '';
alter table share_events add column if not exists referral_code text not null default '';
alter table share_events add column if not exists visitor_hash text not null default '';
alter table share_events alter column article_id set default '';

create table if not exists share_events (
  id text primary key default gen_random_uuid()::text,
  entity_type text not null, -- service | provider_space | story | social_post | page | referral
  entity_id text not null default '',
  channel text not null, -- whatsapp | tiktok | facebook | instagram | x | copy | other
  sharer_user_id text not null default '',
  referral_code text not null default '',
  visitor_hash text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists share_events_entity_idx on share_events (entity_type, entity_id, created_at desc);
create index if not exists share_events_code_idx on share_events (referral_code, created_at desc);

-- Trackable referral visits / conversions
create table if not exists referral_visits (
  id text primary key default gen_random_uuid()::text,
  referral_code text not null,
  referrer_user_id text not null default '',
  path text not null default '',
  visitor_hash text not null default '',
  ip_hash text not null default '',
  converted boolean not null default false,
  convert_type text not null default '', -- signup | space_request | purchase | earn_activate
  convert_user_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists referral_visits_code_idx on referral_visits (referral_code, created_at desc);

-- Two-sided referral program (beyond invite bonuses)
alter table site_settings add column if not exists referral_program_enabled boolean not null default true;
alter table site_settings add column if not exists referral_signup_bonus_cents int not null default 1000;
alter table site_settings add column if not exists referral_provider_bonus_cents int not null default 5000;
alter table site_settings add column if not exists referral_customer_bonus_cents int not null default 500;
alter table site_settings add column if not exists referral_require_account boolean not null default true;
alter table site_settings add column if not exists referral_fraud_max_per_ip int not null default 5;
alter table site_settings add column if not exists growth_analytics_enabled boolean not null default true;

-- Ensure every profile has a stable public referral code
alter table profiles add column if not exists referral_code text not null default '';
alter table profiles add column if not exists referral_earnings_cents int not null default 0;
alter table profiles add column if not exists referral_signups int not null default 0;
alter table profiles add column if not exists referral_conversions int not null default 0;

-- Backfill empty codes
update profiles set referral_code = lower(substr(md5(user_id || coalesce(handle,'') || random()::text), 1, 10))
  where referral_code is null or referral_code = '';

create unique index if not exists profiles_referral_code_uidx on profiles (referral_code) where referral_code <> '';

-- Expand earnings kinds
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'earnings'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table earnings drop constraint if exists %I', r.conname);
  end loop;
exception when undefined_table then null;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'welcome_bonus', 'invite_bonus', 'deposit_credit',
  'social_view', 'social_like', 'social_comment', 'social_share',
  'social_engagement_unit',
  'referral_signup', 'referral_provider', 'referral_customer', 'referral_share'
));

-- Programmatic SEO landing pages (service × location × category)
create table if not exists seo_landing_pages (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique, -- e.g. computer-repair/nairobi
  page_type text not null default 'service_location', -- service | service_location | category | providers
  title text not null,
  h1 text not null default '',
  meta_description text not null default '',
  body_md text not null default '',
  category_id text not null default '',
  category_slug text not null default '',
  location_slug text not null default '',
  location_label text not null default '',
  status text not null default 'draft', -- draft | live | noindex
  impressions int not null default 0,
  clicks int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists seo_landing_live_idx on seo_landing_pages (status, page_type);

-- Saved searches / alerts (retention)
create table if not exists saved_searches (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  query text not null default '',
  category_slug text not null default '',
  location text not null default '',
  filters_json text not null default '{}',
  alert_enabled boolean not null default true,
  alert_frequency text not null default 'daily', -- instant | daily | weekly
  last_alerted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists saved_searches_user_idx on saved_searches (user_id, created_at desc);

-- Growth analytics daily rollup
create table if not exists growth_daily_stats (
  day date primary key,
  dau int not null default 0,
  mau_estimate int not null default 0,
  organic_visits int not null default 0,
  shares int not null default 0,
  share_visits int not null default 0,
  referral_signups int not null default 0,
  referral_conversions int not null default 0,
  zero_result_searches int not null default 0,
  service_views int not null default 0,
  enquiries int not null default 0,
  updated_at timestamptz not null default now()
);

insert into feature_terms (feature_key, title, summary, body_md) values (
  'referrals',
  'Refer & earn',
  'Share your link. When people join or use services through you, you can earn — rates set by admin.',
  E'## Refer & earn\n\n1. Open **Referral dashboard** (`/referrals`) after signing in.\n2. Copy your unique link or share via WhatsApp, Facebook, X, etc.\n3. When someone signs up or completes a qualifying action attributed to your code, you may earn a bonus (admin-controlled).\n4. Track visits, signups, and earnings on your dashboard.\n5. Fraud rules apply: duplicate accounts and abuse may void rewards.\n\nAdmin enables or disables each reward type and amounts.'
) on conflict (feature_key) do update set title = excluded.title, summary = excluded.summary, body_md = excluded.body_md, updated_at = now();

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href)
values ('referrals', 'Refer & earn', 'Invite friends and earn when they join', true, false, true, true, false, 28, 'gift', '/referrals')
on conflict (key) do update set footer_show = true, href = '/referrals', updated_at = now();
