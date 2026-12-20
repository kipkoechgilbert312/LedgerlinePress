-- Features inspired by major news magazine scripts (breaking news, polls, reactions, tags index)

-- Breaking news ticker
create table if not exists breaking_news (
  id text primary key,
  title text not null,
  href text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists breaking_news_active_idx on breaking_news (active, sort_order);

alter table site_settings add column if not exists breaking_news_enabled boolean not null default true;
alter table site_settings add column if not exists dark_mode_default text not null default 'system'; -- system | light | dark

-- Polls
create table if not exists polls (
  id text primary key,
  question text not null,
  options_json jsonb not null default '[]', -- [{id,label}]
  status text not null default 'active' check (status in ('active','closed','draft')),
  ends_at timestamptz,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists poll_votes (
  id text primary key,
  poll_id text not null references polls(id) on delete cascade,
  option_id text not null,
  voter_key text not null, -- user id or anon fingerprint
  created_at timestamptz not null default now(),
  unique (poll_id, voter_key)
);
create index if not exists poll_votes_poll_idx on poll_votes (poll_id);

-- Emoji reactions on articles (beyond like)
create table if not exists article_reactions (
  id text primary key,
  article_id text not null,
  reaction text not null, -- like | love | wow | sad | angry | fire
  voter_key text not null,
  created_at timestamptz not null default now(),
  unique (article_id, voter_key, reaction)
);
create index if not exists article_reactions_article_idx on article_reactions (article_id);

-- Ensure tags searchable (already jsonb on articles in later migrations)
