-- Advanced Hope Stories comment moderation + reader retention analytics

-- Comment quality / moderation metadata
alter table hope_comments add column if not exists toxicity_score real not null default 0;
alter table hope_comments add column if not exists spam_score real not null default 0;
alter table hope_comments add column if not exists auto_flagged boolean not null default false;
alter table hope_comments add column if not exists flag_reason text not null default '';
alter table hope_comments add column if not exists moderated_at timestamptz;
alter table hope_comments add column if not exists moderated_by text not null default '';

create index if not exists hope_comments_status_idx on hope_comments (status, created_at desc);
create index if not exists hope_comments_flagged_idx on hope_comments (auto_flagged, status) where auto_flagged = true;

-- Structured comment reports (user + auto)
create table if not exists hope_comment_flags (
  id text primary key,
  comment_id text not null references hope_comments(id) on delete cascade,
  story_id text not null default '',
  reporter_id text not null default '',
  reason text not null default '',
  details text not null default '',
  status text not null default 'open', -- open | reviewed | dismissed | actioned
  created_at timestamptz not null default now()
);
create index if not exists hope_comment_flags_open_idx on hope_comment_flags (status, created_at desc);

-- Rate-limit ledger for hope engagement actions
create table if not exists hope_action_rate (
  id text primary key,
  user_id text not null,
  action text not null, -- comment | like | share | report
  window_start timestamptz not null default now(),
  count int not null default 1
);
create index if not exists hope_action_rate_user_idx on hope_action_rate (user_id, action, window_start desc);

-- Reader retention: session-level visits to Hope
create table if not exists hope_reader_sessions (
  id text primary key,
  visitor_key text not null,
  user_id text not null default '',
  story_id text not null default '',
  event_type text not null default 'view', -- view | like | comment | share | return
  day date not null default (now()::date),
  created_at timestamptz not null default now()
);
create index if not exists hope_reader_sessions_visitor_idx on hope_reader_sessions (visitor_key, day);
create index if not exists hope_reader_sessions_day_idx on hope_reader_sessions (day, event_type);
create index if not exists hope_reader_sessions_user_idx on hope_reader_sessions (user_id, day) where user_id <> '';

-- Daily retention rollups (pre-aggregated for dashboards)
create table if not exists hope_retention_daily (
  id text primary key,
  day date not null unique,
  unique_visitors int not null default 0,
  returning_visitors int not null default 0,
  new_visitors int not null default 0,
  story_views int not null default 0,
  comments int not null default 0,
  likes int not null default 0,
  shares int not null default 0,
  d1_return_rate real not null default 0,
  d7_return_rate real not null default 0
);
