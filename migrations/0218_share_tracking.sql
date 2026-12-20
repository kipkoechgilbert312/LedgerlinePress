-- Share tracking for anonymous and signed-in readers. Additive and idempotent.
-- One counted share per visitor, per article, per channel, per day.
create table if not exists article_share_events (
  id text primary key,
  article_id text not null references articles (id) on delete cascade,
  visitor_key text not null,
  user_id text not null default '',
  channel text not null,
  share_day date not null default current_date,
  created_at timestamptz not null default now(),
  unique (article_id, visitor_key, channel, share_day)
);
create index if not exists article_share_events_article_idx on article_share_events (article_id, created_at);
