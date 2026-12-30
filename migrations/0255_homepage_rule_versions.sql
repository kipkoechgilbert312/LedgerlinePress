create table if not exists homepage_rule_versions (
  id text primary key,
  rules jsonb not null,
  saved_by text not null default '',
  created_at timestamptz not null default now()
);
