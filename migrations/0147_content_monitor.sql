-- Per-owner content engagement monitor (views, likes, comments, shares, clicks)
create table if not exists content_engagement_events (
  id text primary key,
  owner_user_id text not null,
  content_type text not null, -- article | heartbridge | classified | job | reporter | feed | course | event | hope | other
  content_id text not null,
  content_title text not null default '',
  event_type text not null, -- view | like | comment | share | click | unlock | apply | save | reaction
  actor_user_id text,
  meta text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_ce_owner_created on content_engagement_events (owner_user_id, created_at desc);
create index if not exists idx_ce_content on content_engagement_events (content_type, content_id, created_at desc);
create index if not exists idx_ce_event on content_engagement_events (event_type);

create table if not exists content_engagement_daily (
  id text primary key,
  owner_user_id text not null,
  content_type text not null,
  content_id text not null,
  day date not null,
  views int not null default 0,
  likes int not null default 0,
  comments int not null default 0,
  shares int not null default 0,
  clicks int not null default 0,
  reactions int not null default 0,
  unique (owner_user_id, content_type, content_id, day)
);
create index if not exists idx_ced_owner_day on content_engagement_daily (owner_user_id, day desc);
