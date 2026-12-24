-- LedgerlinePress Content Discovery & Ranking Engine
-- Weights, exclusions, featured placements, rotation limits.
-- Ranking visibility is independent of earnings / payouts.

create table if not exists ranking_engine_settings (
  id text primary key default 'default',
  weights jsonb not null default '{}'::jsonb,
  method_overrides jsonb not null default '{}'::jsonb,
  excluded_ids jsonb not null default '[]'::jsonb,
  excluded_slugs jsonb not null default '[]'::jsonb,
  featured_ids jsonb not null default '[]'::jsonb,
  featured_slugs jsonb not null default '[]'::jsonb,
  max_homepage_appearances int not null default 2,
  new_content_boost_hours int not null default 48,
  new_content_boost_factor numeric not null default 1.35,
  enabled boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table ranking_engine_settings add column if not exists excluded_ids jsonb not null default '[]'::jsonb;
alter table ranking_engine_settings add column if not exists excluded_slugs jsonb not null default '[]'::jsonb;
alter table ranking_engine_settings add column if not exists featured_ids jsonb not null default '[]'::jsonb;
alter table ranking_engine_settings add column if not exists featured_slugs jsonb not null default '[]'::jsonb;
alter table ranking_engine_settings add column if not exists max_homepage_appearances int not null default 2;
alter table ranking_engine_settings add column if not exists new_content_boost_hours int not null default 48;
alter table ranking_engine_settings add column if not exists new_content_boost_factor numeric not null default 1.35;

insert into ranking_engine_settings (id, weights)
values (
  'default',
  '{"engagement":0.25,"readingQuality":0.20,"freshness":0.15,"sharing":0.10,"editorialQuality":0.10,"personalRelevance":0.10,"communityImpact":0.05,"usefulness":0.05}'::jsonb
)
on conflict (id) do nothing;

create table if not exists ranking_analytics_snapshots (
  id text primary key,
  method_key text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
