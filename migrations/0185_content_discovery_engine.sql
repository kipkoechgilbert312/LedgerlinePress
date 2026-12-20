-- Unified content discovery: settings, impressions (extends distribution engine)
-- Safe / idempotent for production.

create table if not exists discovery_settings (
  id int primary key default 1,
  mixed_enabled boolean not null default true,
  cross_category boolean not null default true,
  personalization boolean not null default true,
  trending_enabled boolean not null default true,
  fair_rotation boolean not null default true,
  exposure_tracking boolean not null default true,
  type_weights jsonb not null default '{}'::jsonb,
  diversity_max_same_type int not null default 2,
  diversity_max_same_author int not null default 2,
  placement_matrix jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into discovery_settings (id) values (1) on conflict (id) do nothing;

create table if not exists discovery_impressions (
  id text primary key,
  content_key text not null,
  placement text not null default '',
  viewer_key text not null default '',
  event_type text not null default 'impression',
  created_at timestamptz not null default now()
);

create index if not exists discovery_imp_content on discovery_impressions (content_key, created_at desc);
create index if not exists discovery_imp_placement on discovery_impressions (placement, created_at desc);
create index if not exists discovery_imp_created on discovery_impressions (created_at desc);
