-- Real-time read sessions: qualified reads, reading duration, completion, fraud flags.
-- Additive and idempotent. Raw IPs are never stored; only a salted hash.
create table if not exists article_read_sessions (
  id text primary key,
  article_id text not null,
  visitor_key text not null,
  user_id text not null default '',
  ip_hash text not null default '',
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  active_seconds int not null default 0,
  max_scroll_pct int not null default 0,
  heartbeats int not null default 0,
  qualified boolean not null default false,
  completed boolean not null default false,
  flagged text not null default '',
  paid_view_registered boolean not null default false
);
create index if not exists article_read_sessions_article_idx on article_read_sessions (article_id, started_at);
create index if not exists article_read_sessions_visitor_idx on article_read_sessions (visitor_key, article_id, started_at);
create index if not exists article_read_sessions_ip_idx on article_read_sessions (ip_hash, started_at);
