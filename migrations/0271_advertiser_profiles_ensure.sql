-- Idempotent repair: some databases reported "relation advertiser_profiles does not exist".
-- Creates the table and every column the advertiser dashboard reads, and does nothing where they already exist.
create table if not exists advertiser_profiles (
  user_id text primary key,
  business_name text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  updated_at timestamptz not null default now()
);

alter table advertiser_profiles add column if not exists account_type text not null default 'business';
alter table advertiser_profiles add column if not exists contact_person text not null default '';
alter table advertiser_profiles add column if not exists terms_version text not null default '';
alter table advertiser_profiles add column if not exists terms_accepted_at timestamptz;
alter table advertiser_profiles add column if not exists verified boolean not null default false;
alter table advertiser_profiles add column if not exists suspended boolean not null default false;
