-- Featured Employer branding packs (upsell on jobs board)

alter table site_settings add column if not exists employer_branding_enabled boolean not null default true;
alter table site_settings add column if not exists employer_branding_packs_json text not null default '';

-- Company branding fields
alter table profiles add column if not exists logo_url text not null default '';
alter table profiles add column if not exists banner_url text not null default '';
alter table profiles add column if not exists brand_color text not null default '';
alter table profiles add column if not exists tagline text not null default '';
alter table profiles add column if not exists about_short text not null default '';
alter table profiles add column if not exists website_url text not null default '';
alter table profiles add column if not exists featured_until timestamptz;
alter table profiles add column if not exists featured_pack_id text not null default '';
alter table profiles add column if not exists featured_priority int not null default 0;
alter table profiles add column if not exists spotlight_enabled boolean not null default false;

-- Catalog of packs (admin can also use JSON on site_settings)
create table if not exists employer_branding_packs (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  -- features
  featured_badge boolean not null default true,
  homepage_spotlight boolean not null default false,
  jobs_board_banner boolean not null default false,
  logo_on_listings boolean not null default true,
  priority_boost int not null default 10, -- higher = listed first among featured
  max_featured_jobs int not null default 3,
  custom_color boolean not null default false,
  analytics boolean not null default false,
  active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

insert into employer_branding_packs (
  id, name, description, price_cents, duration_days,
  featured_badge, homepage_spotlight, jobs_board_banner, logo_on_listings,
  priority_boost, max_featured_jobs, custom_color, analytics, sort_order
) values
  (
    'brand_starter',
    'Starter Featured',
    'Featured badge + logo on your job cards for 30 days.',
    150000, 30,
    true, false, false, true,
    10, 2, false, false, 10
  ),
  (
    'brand_growth',
    'Growth Branding',
    'Badge, logo, jobs-board banner strip, up to 5 featured jobs.',
    350000, 30,
    true, false, true, true,
    25, 5, true, true, 20
  ),
  (
    'brand_spotlight',
    'Spotlight Employer',
    'Homepage + jobs spotlight, banner, priority placement, analytics.',
    750000, 30,
    true, true, true, true,
    50, 15, true, true, 30
  ),
  (
    'brand_spotlight_90',
    'Spotlight 90 days',
    'Full spotlight package for a quarter (best value).',
    1800000, 90,
    true, true, true, true,
    50, 20, true, true, 40
  )
on conflict (id) do nothing;

create table if not exists employer_branding_orders (
  id text primary key,
  user_id text not null,
  company_id text not null default '',
  pack_id text not null,
  pack_name text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  status text not null default 'pending', -- pending | paid | cancelled | expired
  payment_method text not null default '',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists employer_branding_orders_user_idx
  on employer_branding_orders (user_id, created_at desc);

-- Which jobs are boosted under an active pack
alter table jobs add column if not exists branding_featured boolean not null default false;
alter table jobs add column if not exists branding_featured_until timestamptz;
