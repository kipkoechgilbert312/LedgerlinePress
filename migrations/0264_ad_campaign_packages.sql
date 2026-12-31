create table if not exists ad_campaign_packages (
  id text primary key,
  name text not null,
  price_cents int not null,
  days int not null,
  places text not null default '["home"]',
  max_impressions int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table house_ads add column if not exists package_id text not null default '';
