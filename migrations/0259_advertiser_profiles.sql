create table if not exists advertiser_profiles (
  user_id text primary key,
  business_name text not null,
  contact_email text not null,
  contact_phone text not null,
  updated_at timestamptz not null default now()
);
