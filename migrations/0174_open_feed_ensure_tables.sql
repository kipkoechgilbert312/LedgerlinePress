-- Ensure Open Feed engagement tables exist (likes, follows, saves, settings, ledger)
-- Safe to re-run. Fixes: relation "open_feed_follows" does not exist

create table if not exists social_likes (
  user_id text not null,
  post_id text not null,
  reaction text not null default 'like',
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
-- older schema used (post_id, user_id) — add reaction column if table already existed
alter table social_likes add column if not exists reaction text not null default 'like';

create table if not exists open_feed_follows (
  follower_id text not null,
  following_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);
create index if not exists open_feed_follows_following_idx on open_feed_follows (following_id);

create table if not exists open_feed_saves (
  user_id text not null,
  post_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists open_feed_settings (
  id int primary key default 1,
  ads_enabled boolean not null default true,
  earn_per_like_cents int not null default 10,
  earn_per_comment_cents int not null default 25,
  earn_per_share_cents int not null default 40,
  min_payout_cents int not null default 100000,
  payout_day int not null default 25,
  monetization_min_followers int not null default 1000,
  monetization_deposit_cents int not null default 50000,
  updated_at timestamptz not null default now()
);
insert into open_feed_settings (id) values (1) on conflict (id) do nothing;

create table if not exists open_feed_earn_ledger (
  id text primary key,
  user_id text not null,
  post_id text not null default '',
  kind text not null,
  amount_cents int not null default 0,
  meta text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists open_feed_earn_ledger_user_idx on open_feed_earn_ledger (user_id, created_at desc);

create table if not exists social_follows (
  follower_id text not null,
  following_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

alter table profiles add column if not exists open_feed_followers int not null default 0;
alter table profiles add column if not exists open_feed_following int not null default 0;
alter table profiles add column if not exists open_feed_balance_cents int not null default 0;
alter table profiles add column if not exists open_feed_bio text not null default '';
alter table profiles add column if not exists open_feed_cover_url text not null default '';
alter table profiles add column if not exists open_feed_payout_method text not null default '';
alter table profiles add column if not exists open_feed_payout_details text not null default '';
alter table profiles add column if not exists open_feed_monetized boolean not null default false;
