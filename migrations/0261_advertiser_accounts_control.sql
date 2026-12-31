alter table advertiser_profiles add column if not exists account_type text not null default 'business';
alter table advertiser_profiles add column if not exists contact_person text not null default '';
alter table advertiser_profiles add column if not exists terms_version text not null default '';
alter table advertiser_profiles add column if not exists terms_accepted_at timestamptz;
alter table advertiser_profiles add column if not exists verified boolean not null default false;
alter table advertiser_profiles add column if not exists suspended boolean not null default false;
