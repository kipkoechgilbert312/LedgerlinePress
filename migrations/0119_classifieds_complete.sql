-- Classifieds completeness: packages, featured, save/report, locations,
-- dashboard stats, review badges, payment history, earnings deductions (LedgerlinePress)

-- Locations for typeahead
create table if not exists classified_locations (
  id text primary key default gen_random_uuid()::text,
  country text not null default 'Kenya',
  state_region text not null default '',
  city text not null,
  slug text not null unique,
  popular boolean not null default false,
  sort_order int not null default 100,
  enabled boolean not null default true
);
insert into classified_locations (id, country, state_region, city, slug, popular, sort_order) values
  ('cl-nai','Kenya','Nairobi','Nairobi','nairobi',true,10),
  ('cl-msa','Kenya','Coast','Mombasa','mombasa',true,20),
  ('cl-kis','Kenya','Nyanza','Kisumu','kisumu',true,30),
  ('cl-nak','Kenya','Rift Valley','Nakuru','nakuru',true,40),
  ('cl-eld','Kenya','Rift Valley','Eldoret','eldoret',true,50),
  ('cl-remote','Kenya','','Remote / Nationwide','remote',true,60)
on conflict (slug) do nothing;

-- Categories homepage rows + filters
create table if not exists classified_categories (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  parent_id text not null default '',
  icon text not null default '',
  homepage_row boolean not null default true,
  sort_order int not null default 100,
  enabled boolean not null default true,
  filter_fields_json text not null default '[]'
);

-- Compatibility with the legacy classified_categories table
alter table classified_categories
  add column if not exists parent_id text not null default '',
  add column if not exists homepage_row boolean not null default true,
  add column if not exists filter_fields_json text not null default '[]';

insert into classified_categories (id, slug, name, homepage_row, sort_order) values
  ('cc-vehicles','vehicles','Vehicles',true,10),
  ('cc-property','property','Property',true,20),
  ('cc-electronics','electronics','Electronics',true,30),
  ('cc-jobs','jobs-gigs','Jobs & Gigs',true,40),
  ('cc-services','services','Services',true,50),
  ('cc-home','home-garden','Home & Garden',true,60),
  ('cc-fashion','fashion','Fashion',false,70),
  ('cc-other','other','Other',true,99)
on conflict (slug) do nothing;

-- Core listings (if not already from market/classifieds)
create table if not exists classified_listings (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  title text not null,
  slug text not null unique,
  body text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  category_id text not null default '',
  location_id text not null default '',
  city text not null default '',
  country text not null default 'Kenya',
  phone text not null default '',
  email text not null default '',
  images_json text not null default '[]',
  features_json text not null default '{}',
  status text not null default 'pending', -- pending | active | inactive | rejected | deleted
  review_reason text not null default '',
  is_featured boolean not null default false,
  featured_until timestamptz,
  views int not null default 0,
  package_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Compatibility with the legacy classified_listings table
alter table classified_listings
  add column if not exists body text not null default '',
  add column if not exists location_id text not null default '',
  add column if not exists country text not null default 'Kenya',
  add column if not exists email text not null default '',
  add column if not exists images_json text not null default '[]',
  add column if not exists features_json text not null default '{}',
  add column if not exists review_reason text not null default '',
  add column if not exists is_featured boolean not null default false,
  add column if not exists package_id text not null default '';

update classified_listings
set body = body_md,
    location_id = location,
    images_json = image_urls,
    is_featured = featured;

create index if not exists cl_status_feat_idx on classified_listings (status, is_featured, featured_until desc nulls last, created_at desc);
create index if not exists cl_user_idx on classified_listings (user_id, status);
create index if not exists cl_cat_loc_idx on classified_listings (category_id, location_id, status);

create table if not exists classified_saved (
  user_id text not null,
  listing_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create table if not exists classified_reports (
  id text primary key default gen_random_uuid()::text,
  listing_id text not null,
  reporter_id text not null default '',
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Posting packages
create table if not exists classified_packages (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  ads_limit int not null default 1,
  featured_days_per_ad int not null default 0,
  validity_days int not null default 30,
  price_cents int not null default 0,
  is_free boolean not null default false,
  enabled boolean not null default true,
  sort_order int not null default 100
);
insert into classified_packages (id, name, ads_limit, featured_days_per_ad, validity_days, price_cents, is_free, sort_order) values
  ('cp-free','Free starter',3,0,30,0,true,10),
  ('cp-basic','Basic',15,3,30,150000,false,20),
  ('cp-pro','Pro seller',50,7,30,400000,false,30),
  ('cp-biz','Business',200,14,90,1200000,false,40)
on conflict (id) do nothing;

create table if not exists classified_user_packages (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  package_id text not null,
  ads_remaining int not null default 0,
  featured_days_remaining int not null default 0,
  valid_until timestamptz,
  status text not null default 'active',
  payment_ref text not null default '',
  amount_cents int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists classified_featured_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  listing_id text not null,
  days int not null default 7,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists classified_payment_history (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  kind text not null, -- package | featured | banner
  ref_id text not null default '',
  amount_cents int not null default 0,
  method text not null default '',
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

-- Site classified settings
create table if not exists classified_settings (
  id int primary key default 1 check (id = 1),
  require_package boolean not null default false,
  require_verification boolean not null default true,
  auto_approve boolean not null default false,
  packages_enabled boolean not null default true,
  featured_week_cents int not null default 25000,
  featured_month_cents int not null default 80000,
  grid_default boolean not null default true,
  hero_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into classified_settings (id) values (1) on conflict do nothing;

-- Platform earnings deductions (LedgerlinePress-controlled)
create table if not exists earnings_deduction_rules (
  id text primary key default gen_random_uuid()::text,
  source_key text not null unique, -- classified_sale | job_boost | all | writer_earn | etc.
  label text not null,
  enabled boolean not null default true,
  fee_bps int not null default 1000, -- 10%
  tax_bps int not null default 0,
  min_fee_cents int not null default 0,
  note text not null default ''
);
insert into earnings_deduction_rules (id, source_key, label, fee_bps, tax_bps) values
  ('edr-all','all','Default all earnings',1000,0),
  ('edr-class','classified_sale','Classified sale / boost share',1000,0),
  ('edr-writer','writer_earn','Writer / reader earn',1000,0),
  ('edr-employer','employer_engagement','Employer engagement earn',500,0),
  ('edr-live','live_gifts','Live gifts',1500,0)
on conflict (source_key) do nothing;

create table if not exists earnings_deduction_log (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  source_key text not null,
  gross_cents int not null,
  fee_cents int not null default 0,
  tax_cents int not null default 0,
  net_cents int not null,
  ref_key text not null default '',
  created_at timestamptz not null default now()
);

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('classified_package', true, 'Classified posting package', 100),
  ('classified_featured', true, 'Feature classified listing', 100)
on conflict (feature_key) do update set enabled = true;

insert into feature_payment_methods (feature_key, method_code, method, enabled)
select k,
       case when m = 'mpesa_stk' then 'mpesa' else m end,
       m,
       true
from (values ('classified_package'),('classified_featured')) as f(k)
cross join (values ('mpesa_stk'),('wallet'),('paypal'),('bank'),('stripe')) as x(m)
on conflict do nothing;
