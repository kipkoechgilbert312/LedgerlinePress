-- Facebook-style social feed (memes / community posts), friends, interactions, earnings
-- Safe to re-run

-- Expand earnings kinds
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'earnings'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table earnings drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'welcome_bonus', 'invite_bonus', 'deposit_credit',
  'social_view', 'social_like', 'social_comment', 'social_share'
));

-- Admin settings
alter table site_settings add column if not exists social_feed_enabled boolean not null default true;
alter table site_settings add column if not exists social_feed_label text not null default 'Community';
alter table site_settings add column if not exists social_feed_slug text not null default 'memes';
alter table site_settings add column if not exists social_earn_enabled boolean not null default true;
alter table site_settings add column if not exists social_earn_without_monetized boolean not null default true;
alter table site_settings add column if not exists social_rate_view_cents int not null default 5;
alter table site_settings add column if not exists social_rate_like_cents int not null default 20;
alter table site_settings add column if not exists social_rate_comment_cents int not null default 50;
alter table site_settings add column if not exists social_rate_share_cents int not null default 80;
alter table site_settings add column if not exists social_monetize_min_followers int not null default 100;
alter table site_settings add column if not exists social_nsfw_block boolean not null default true;
alter table site_settings add column if not exists social_moderation_api_url text not null default '';
alter table site_settings add column if not exists social_moderation_api_key text not null default '';
alter table site_settings add column if not exists social_require_login_to_post boolean not null default true;
alter table site_settings add column if not exists social_page_size int not null default 15;

-- Social profiles extras
alter table profiles add column if not exists social_followers int not null default 0;
alter table profiles add column if not exists social_following int not null default 0;
alter table profiles add column if not exists social_monetized boolean not null default false;
alter table profiles add column if not exists social_bio text not null default '';

-- Posts (Facebook-style)
create table if not exists social_posts (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  body text not null default '',
  image_url text not null default '',
  category text not null default 'memes',
  status text not null default 'published' check (status in ('published', 'pending', 'rejected', 'hidden')),
  moderation_note text not null default '',
  nsfw_score real not null default 0,
  views int not null default 0,
  likes int not null default 0,
  comments int not null default 0,
  shares int not null default 0,
  monetized boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists social_posts_feed_idx on social_posts (status, created_at desc);
create index if not exists social_posts_user_idx on social_posts (user_id, created_at desc);

create table if not exists social_likes (
  post_id text not null references social_posts (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists social_comments (
  id text primary key,
  post_id text not null references social_posts (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  body text not null,
  status text not null default 'visible' check (status in ('visible', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists social_comments_post_idx on social_comments (post_id, created_at);

create table if not exists social_shares (
  post_id text not null references social_posts (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists social_views (
  post_id text not null references social_posts (id) on delete cascade,
  viewer_key text not null,
  view_date date not null default (current_date),
  user_id text,
  primary key (post_id, viewer_key, view_date)
);

-- Friends
create table if not exists social_friendships (
  id text primary key,
  requester_id text not null references profiles (user_id) on delete cascade,
  addressee_id text not null references profiles (user_id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'blocked')),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (requester_id, addressee_id)
);

create index if not exists social_friendships_user_idx on social_friendships (addressee_id, status);
create index if not exists social_friendships_req_idx on social_friendships (requester_id, status);

-- Followers (for monetization threshold)
create table if not exists social_follows (
  follower_id text not null references profiles (user_id) on delete cascade,
  following_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create index if not exists social_follows_following_idx on social_follows (following_id);
