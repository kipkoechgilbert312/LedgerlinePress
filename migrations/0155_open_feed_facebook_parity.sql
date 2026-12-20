-- Open Feed Facebook-parity: edit posts, soft-delete, status delete, profile cover, follows, earnings hooks
alter table profiles add column if not exists cover_url text not null default '';
alter table profiles add column if not exists banner_url text not null default '';
alter table profiles add column if not exists open_feed_bio text not null default '';
alter table profiles add column if not exists social_followers integer not null default 0;
alter table profiles add column if not exists social_following integer not null default 0;

-- Soft delete + edit tracking on social posts
alter table social_posts add column if not exists deleted_at timestamptz;
alter table social_posts add column if not exists edited_at timestamptz;
alter table social_posts add column if not exists body_original text not null default '';

create index if not exists social_posts_not_deleted_idx
  on social_posts (created_at desc) where deleted_at is null;

-- Status soft delete
alter table open_feed_statuses add column if not exists deleted_at timestamptz;
alter table open_feed_statuses add column if not exists edited_at timestamptz;

-- Follow graph (if not present from 0028)
create table if not exists social_follows (
  follower_id text not null,
  following_id text not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);
create index if not exists social_follows_following_idx on social_follows (following_id);

-- Open feed earnings ledger (admin rates still control amounts)
create table if not exists open_feed_earnings (
  id text primary key,
  user_id text not null,
  kind text not null default 'engagement', -- engagement | reaction | view | gift | status
  amount_cents integer not null default 0,
  currency text not null default 'KES',
  ref_type text not null default '',
  ref_id text not null default '',
  meta_json text not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists open_feed_earnings_user_idx on open_feed_earnings (user_id, created_at desc);

-- Min withdrawal & user withdraw toggle (platform settings keys used by desk)
-- social_user_withdraw_enabled, social_min_withdraw_cents, open_feed_earn_enabled already used in community desk
