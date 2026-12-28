create table if not exists seo_slug_redirects (
  old_slug text primary key,
  article_id text not null,
  created_at timestamptz not null default now()
);
create table if not exists seo_referral_daily (
  article_id text not null,
  source text not null,
  day date not null default current_date,
  visits integer not null default 0,
  engaged integer not null default 0,
  primary key (article_id, source, day)
);
