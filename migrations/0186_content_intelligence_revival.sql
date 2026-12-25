-- Content Intelligence, Revival & Rediscovery (additive, idempotent)
-- Does not replace content_engagement_* or discovery tables.

create table if not exists content_revival_campaigns (
  id text primary key,
  title text not null default '',
  objective text not null default '',
  status text not null default 'draft',
  created_by text,
  tenant_id text,
  started_at timestamptz,
  ended_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table content_revival_campaigns
  add column if not exists title text not null default '',
  add column if not exists objective text not null default '',
  add column if not exists status text not null default 'draft',
  add column if not exists created_by text,
  add column if not exists tenant_id text,
  add column if not exists started_at timestamptz,
  add column if not exists ended_at timestamptz,
  add column if not exists notes text not null default '',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();


create table if not exists content_revival_actions (
  id text primary key,
  campaign_id text,
  content_type text not null default 'article',
  content_id text not null,
  content_slug text not null default '',
  content_title text not null default '',
  classification text not null default 'underexposed',
  strategy text not null default 'homepage_rediscovery',
  label_key text not null default 'worth_revisiting',
  status text not null default 'proposed',
  evidence jsonb not null default '{}'::jsonb,
  proposal text not null default '',
  result_note text not null default '',
  error_detail text not null default '',
  approved_by text,
  executed_by text,
  baseline jsonb not null default '{}'::jsonb,
  measured jsonb not null default '{}'::jsonb,
  priority int not null default 5,
  frequency_cap int not null default 3,
  impressions_served int not null default 0,
  last_shown_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table content_revival_actions
  add column if not exists campaign_id text,
  add column if not exists content_type text not null default 'article',
  add column if not exists content_id text not null default '',
  add column if not exists content_slug text not null default '',
  add column if not exists content_title text not null default '',
  add column if not exists classification text not null default 'underexposed',
  add column if not exists strategy text not null default 'homepage_rediscovery',
  add column if not exists label_key text not null default 'worth_revisiting',
  add column if not exists status text not null default 'proposed',
  add column if not exists evidence jsonb not null default '{}'::jsonb,
  add column if not exists proposal text not null default '',
  add column if not exists result_note text not null default '',
  add column if not exists error_detail text not null default '',
  add column if not exists approved_by text,
  add column if not exists executed_by text,
  add column if not exists baseline jsonb not null default '{}'::jsonb,
  add column if not exists measured jsonb not null default '{}'::jsonb,
  add column if not exists priority int not null default 5,
  add column if not exists frequency_cap int not null default 3,
  add column if not exists impressions_served int not null default 0,
  add column if not exists last_shown_at timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists cra_status_idx on content_revival_actions (status, priority, last_shown_at);
create index if not exists cra_content_idx on content_revival_actions (content_type, content_id);
create index if not exists cra_label_idx on content_revival_actions (label_key, status);

create table if not exists content_revival_events (
  id text primary key,
  action_id text not null,
  event_type text not null,
  detail text not null default '',
  actor_id text,
  created_at timestamptz not null default now()
);

alter table content_revival_events
  add column if not exists action_id text not null default '',
  add column if not exists event_type text not null default '',
  add column if not exists detail text not null default '',
  add column if not exists actor_id text,
  add column if not exists created_at timestamptz not null default now();


create index if not exists cre_action_idx on content_revival_events (action_id, created_at desc);

create table if not exists content_media_audit (
  id text primary key,
  content_type text not null default 'article',
  content_id text not null,
  field_name text not null default 'cover_url',
  media_url text not null default '',
  status text not null default 'unknown',
  http_status int,
  mime_type text not null default '',
  failure_reason text not null default '',
  suggested_url text not null default '',
  repaired_url text not null default '',
  repaired_by text,
  checked_at timestamptz not null default now(),
  unique (content_type, content_id, field_name)
);

alter table content_media_audit
  add column if not exists content_type text not null default 'article',
  add column if not exists content_id text not null default '',
  add column if not exists field_name text not null default 'cover_url',
  add column if not exists media_url text not null default '',
  add column if not exists status text not null default 'unknown',
  add column if not exists http_status int,
  add column if not exists mime_type text not null default '',
  add column if not exists failure_reason text not null default '',
  add column if not exists suggested_url text not null default '',
  add column if not exists repaired_url text not null default '',
  add column if not exists repaired_by text,
  add column if not exists checked_at timestamptz not null default now();


create table if not exists content_rediscovery_log (
  id text primary key,
  action_id text not null,
  placement text not null default '',
  viewer_key text not null default '',
  event_type text not null default 'impression',
  created_at timestamptz not null default now()
);

alter table content_rediscovery_log
  add column if not exists action_id text not null default '',
  add column if not exists placement text not null default '',
  add column if not exists viewer_key text not null default '',
  add column if not exists event_type text not null default 'impression',
  add column if not exists created_at timestamptz not null default now();


create index if not exists crl_action_idx on content_rediscovery_log (action_id, created_at desc);
create index if not exists crl_viewer_idx on content_rediscovery_log (viewer_key, action_id, event_type);
