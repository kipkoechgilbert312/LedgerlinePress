-- Phase 1-3 roadmap: personalization, SEO, earnings states, scheduling, notifications

alter table site_settings add column if not exists seo_default_title text not null default '';
alter table site_settings add column if not exists seo_default_description text not null default '';
alter table site_settings add column if not exists enable_premium boolean not null default false;
alter table site_settings add column if not exists premium_day_cents int not null default 5000;
alter table site_settings add column if not exists premium_week_cents int not null default 25000;
alter table site_settings add column if not exists premium_month_cents int not null default 80000;
alter table site_settings add column if not exists max_photos int not null default 3;
alter table site_settings add column if not exists earnings_delay_hours int not null default 24;

alter table articles add column if not exists seo_title text not null default '';
alter table articles add column if not exists seo_description text not null default '';
alter table articles add column if not exists is_premium boolean not null default false;
alter table articles add column if not exists scheduled_at timestamptz;
alter table articles add column if not exists published_version int not null default 1;
alter table articles add column if not exists correction_note text not null default '';

create table if not exists bookmarks (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  article_id text not null references articles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, article_id)
);

create table if not exists follows (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  follow_type text not null, -- author | category | topic
  follow_key text not null,
  created_at timestamptz not null default now(),
  unique(user_id, follow_type, follow_key)
);

create table if not exists reading_history (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  article_id text not null references articles(id) on delete cascade,
  progress_pct int not null default 0,
  last_read_at timestamptz not null default now(),
  unique(user_id, article_id)
);

create table if not exists notifications (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  kind text not null default 'info',
  title text not null,
  body text not null default '',
  link text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists article_revisions (
  id text primary key,
  article_id text not null references articles(id) on delete cascade,
  editor_id text,
  title text not null,
  dek text not null default '',
  body text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_bookmarks_user on bookmarks(user_id);
create index if not exists idx_follows_user on follows(user_id);
create index if not exists idx_reading_history_user on reading_history(user_id, last_read_at desc);
create index if not exists idx_notifications_user on notifications(user_id, created_at desc);
create index if not exists idx_article_revisions_article on article_revisions(article_id, created_at desc);

-- Premium subscriptions for paywalled articles
create table if not exists premium_subscriptions (
  id text primary key,
  user_id text not null references profiles(user_id) on delete cascade,
  plan text not null, -- day | week | month
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'active',
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_premium_subs_user on premium_subscriptions(user_id, ends_at desc);

-- Earnings status refinement
alter table earnings add column if not exists status text not null default 'available';
alter table earnings add column if not exists available_at timestamptz;
