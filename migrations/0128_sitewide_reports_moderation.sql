-- Sitewide suspicious activity / scam reports + auto comment monitoring

alter table site_settings add column if not exists auto_comment_monitor boolean not null default true;
alter table site_settings add column if not exists report_notify_email text not null default '';

create table if not exists site_reports (
  id text primary key,
  reporter_id text not null default '',
  target_type text not null default '', -- user | post | comment | job | profile | other
  target_id text not null default '',
  target_url text not null default '',
  reason text not null default '', -- scam | harassment | impersonation | copied_content | spam | other
  details text not null default '',
  auto_flagged boolean not null default false,
  status text not null default 'open', -- open | reviewing | actioned | dismissed
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default ''
);
create index if not exists site_reports_status_idx on site_reports (status, created_at desc);
create index if not exists site_reports_target_idx on site_reports (target_type, target_id);

create table if not exists site_blocks (
  id text primary key,
  user_id text not null,
  reason text not null default '',
  blocked_by text not null default '', -- staff user id or 'system'
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists comment_monitor_hits (
  id text primary key,
  comment_source text not null default '', -- heartbridge | hope | social | article | other
  comment_id text not null default '',
  post_id text not null default '',
  matched_pattern text not null default '',
  snippet text not null default '',
  status text not null default 'open', -- open | reviewed | dismissed
  created_at timestamptz not null default now()
);
create index if not exists comment_monitor_status_idx on comment_monitor_hits (status, created_at desc);
