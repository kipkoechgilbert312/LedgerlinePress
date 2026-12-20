-- LedgerlinePress verification (paid optional), sitewide sign-in for actions,
-- profile avatar display style (full | half), post images off by default.

-- Sitewide settings
alter table site_settings add column if not exists require_sign_in_for_actions boolean not null default true;
alter table site_settings add column if not exists verification_enabled boolean not null default true;
alter table site_settings add column if not exists verification_fee_cents int not null default 10000; -- 100 KES default
alter table site_settings add column if not exists verification_required_for_dashboard boolean not null default true;
alter table site_settings add column if not exists verification_instructions_md text not null default '';
alter table site_settings add column if not exists default_avatar_style text not null default 'half'; -- full | half
-- Keep post image uploads off unless LedgerlinePress enables them
alter table site_settings add column if not exists allow_image_uploads boolean not null default false;
alter table site_settings add column if not exists allow_image_urls boolean not null default true;
-- HeartBridge: never allow post body images unless explicitly enabled
alter table site_settings add column if not exists heartbridge_allow_post_images boolean not null default false;

-- Profile verification & avatar preference
alter table profiles add column if not exists ledgerline_verified boolean not null default false;
alter table profiles add column if not exists ledgerline_verified_at timestamptz;
alter table profiles add column if not exists avatar_style text not null default 'half'; -- full | half (user preference; site default applies when empty)
alter table profiles add column if not exists verification_paid_at timestamptz;

create table if not exists ledgerline_verification_requests (
  id text primary key,
  user_id text not null,
  full_name text not null default '',
  id_document_url text not null default '',
  proof_note text not null default '',
  fee_cents int not null default 0,
  payment_status text not null default 'none', -- none | pending | paid | waived
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending', -- pending | approved | rejected
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default ''
);
create index if not exists ll_verif_user_idx on ledgerline_verification_requests (user_id, created_at desc);
create index if not exists ll_verif_status_idx on ledgerline_verification_requests (status, created_at desc);
