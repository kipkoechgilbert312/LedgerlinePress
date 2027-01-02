-- Idempotent repair for the advertiser profile table. Safe to run on any database state.
create table if not exists advertiser_profiles (
  user_id text primary key,
  business_name text not null default '',
  created_at timestamptz not null default now()
);
alter table advertiser_profiles add column if not exists account_type text not null default 'business';
alter table advertiser_profiles add column if not exists contact_person text not null default '';
alter table advertiser_profiles add column if not exists contact_email text not null default '';
alter table advertiser_profiles add column if not exists contact_phone text not null default '';
alter table advertiser_profiles add column if not exists terms_version text not null default '';
alter table advertiser_profiles add column if not exists verified boolean not null default false;
alter table advertiser_profiles add column if not exists suspended boolean not null default false;
alter table advertiser_profiles add column if not exists activation_fee_cents bigint not null default 0;
alter table advertiser_profiles add column if not exists activation_paid_at timestamptz;
alter table advertiser_profiles add column if not exists updated_at timestamptz not null default now();
