-- LedgerlinePress Content Discovery & Ranking Engine settings
-- Admin-configurable weights for overall discovery score (sum ~ 1.0)

create table if not exists ranking_engine_settings (
  id text primary key default 'default',
  weights jsonb not null default '{}'::jsonb,
  method_overrides jsonb not null default '{}'::jsonb,
  enabled boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now()
);

insert into ranking_engine_settings (id, weights)
values (
  'default',
  '{"engagement":0.25,"readingQuality":0.20,"freshness":0.15,"sharing":0.10,"editorialQuality":0.10,"personalRelevance":0.10,"communityImpact":0.05,"usefulness":0.05}'::jsonb
)
on conflict (id) do nothing;
