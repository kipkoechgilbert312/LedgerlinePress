-- HeartBridge: Personal Introductions, Private Content Unlock, Member Earnings & Commission Ledger
-- Extends existing Advice Corner without breaking it.

-- Admin-controlled pricing & commission (all values in cents / basis points)
alter table site_settings add column if not exists heartbridge_photo_unlock_cents int not null default 10000; -- 100 KES
alter table site_settings add column if not exists heartbridge_profile_unlock_cents int not null default 15000;
alter table site_settings add column if not exists heartbridge_member_commission_bps int not null default 7000; -- 70%
alter table site_settings add column if not exists heartbridge_platform_commission_bps int not null default 3000; -- 30%
alter table site_settings add column if not exists heartbridge_min_withdraw_cents int not null default 50000; -- 500 KES
alter table site_settings add column if not exists heartbridge_withdraw_fee_cents int not null default 0;
alter table site_settings add column if not exists heartbridge_premium_required boolean not null default false;
alter table site_settings add column if not exists heartbridge_introductions_enabled boolean not null default true;
alter table site_settings add column if not exists heartbridge_allow_post_images boolean not null default true;
alter table site_settings add column if not exists heartbridge_resources_enabled boolean not null default true;

-- Introduction posts are stored as heartbridge_requests with kind = 'introduction'
-- Additional structured fields for professional introductions
alter table heartbridge_requests add column if not exists intro_occupation text not null default '';
alter table heartbridge_requests add column if not exists intro_education text not null default '';
alter table heartbridge_requests add column if not exists intro_business text not null default '';
alter table heartbridge_requests add column if not exists intro_hobbies text not null default '';
alter table heartbridge_requests add column if not exists intro_values text not null default '';
alter table heartbridge_requests add column if not exists intro_goals text not null default '';
alter table heartbridge_requests add column if not exists intro_seeking_type text not null default ''; -- friendship | relationship | marriage | business
alter table heartbridge_requests add column if not exists intro_tags text not null default ''; -- comma separated
alter table heartbridge_requests add column if not exists is_introduction boolean not null default false;

-- Private photo gallery (members explicitly opt-in photos as unlockable)
create table if not exists heartbridge_private_photos (
  id text primary key,
  user_id text not null,
  storage_key text not null default '',          -- server-side path / object key
  public_url text not null default '',           -- only populated after unlock or if public
  is_public boolean not null default false,
  is_unlockable boolean not null default false,  -- explicit consent required
  caption text not null default '',
  sort_order int not null default 0,
  moderation_status text not null default 'pending', -- pending | approved | rejected
  created_at timestamptz not null default now()
);
create index if not exists hb_priv_photos_user_idx on heartbridge_private_photos (user_id, sort_order);

-- Unlock entitlements (photo / phone / extended profile / paid post)
create table if not exists heartbridge_access_entitlements (
  id text primary key,
  buyer_id text not null,
  owner_id text not null,                        -- content owner
  access_type text not null,                     -- photo | phone | profile | post | package
  target_id text not null default '',            -- photo id, request id, or 'phone' / 'profile'
  amount_cents int not null default 0,
  payment_ref text not null default '',
  payment_method text not null default '',
  status text not null default 'pending',        -- pending | confirmed | refunded | revoked
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);
create unique index if not exists hb_entitlement_unique
  on heartbridge_access_entitlements (buyer_id, owner_id, access_type, target_id)
  where status = 'confirmed';
create index if not exists hb_entitlement_buyer_idx on heartbridge_access_entitlements (buyer_id, created_at desc);
create index if not exists hb_entitlement_owner_idx on heartbridge_access_entitlements (owner_id, created_at desc);

-- Genuine commission ledger (one row per confirmed unlock)
create table if not exists heartbridge_commission_ledger (
  id text primary key,
  entitlement_id text not null,
  owner_id text not null,                        -- member who earns
  buyer_id text not null,
  gross_cents int not null,
  processing_fee_cents int not null default 0,
  member_commission_cents int not null,
  platform_commission_cents int not null,
  member_bps int not null,
  platform_bps int not null,
  status text not null default 'pending',        -- pending | available | paid | reversed
  available_at timestamptz,                      -- when it becomes withdrawable
  paid_at timestamptz,
  reversed_at timestamptz,
  reversal_reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists hb_ledger_owner_idx on heartbridge_commission_ledger (owner_id, status, created_at desc);
create index if not exists hb_ledger_entitlement_idx on heartbridge_commission_ledger (entitlement_id);

-- Member earnings summary (materialized for speed; update on ledger changes)
create table if not exists heartbridge_member_earnings (
  user_id text primary key,
  pending_cents int not null default 0,
  available_cents int not null default 0,
  paid_cents int not null default 0,
  reversed_cents int not null default 0,
  updated_at timestamptz not null default now()
);

-- Withdrawal requests (state machine)
create table if not exists heartbridge_withdrawals (
  id text primary key,
  user_id text not null,
  amount_cents int not null,
  fee_cents int not null default 0,
  net_cents int not null,
  method text not null default '',               -- mpesa | bank | other
  payout_details text not null default '',       -- phone or account (encrypted/stored carefully)
  status text not null default 'requested',      -- requested | verifying | approved | processing | paid | rejected | cancelled
  admin_note text not null default '',
  payout_ref text not null default '',
  requested_at timestamptz not null default now(),
  processed_at timestamptz,
  paid_at timestamptz
);
create index if not exists hb_withdraw_user_idx on heartbridge_withdrawals (user_id, requested_at desc);
create index if not exists hb_withdraw_status_idx on heartbridge_withdrawals (status, requested_at);

-- Educational resources CMS (separate from personal stories)
create table if not exists heartbridge_resources (
  id text primary key,
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body_md text not null default '',
  category text not null default 'relationships',
  featured_image text not null default '',
  author_id text not null default '',
  status text not null default 'draft',          -- draft | published | archived
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hb_resources_status_idx on heartbridge_resources (status, published_at desc);

-- Profile view tracking (for dashboard stats)
create table if not exists heartbridge_profile_views (
  id text primary key,
  profile_user_id text not null,
  viewer_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists hb_views_profile_idx on heartbridge_profile_views (profile_user_id, created_at desc);

-- Explicit consent log (audit)
create table if not exists heartbridge_consent_log (
  id text primary key,
  user_id text not null,
  consent_type text not null,                    -- photo_unlockable | phone_unlockable | profile_public | terms
  target_id text not null default '',
  granted boolean not null,
  ip_hint text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists hb_consent_user_idx on heartbridge_consent_log (user_id, created_at desc);
