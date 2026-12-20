-- Open feed: contacts match, people-you-may-know, live, location, activity tags
alter table social_posts add column if not exists location_name text not null default '';
alter table social_posts add column if not exists location_lat double precision;
alter table social_posts add column if not exists location_lng double precision;
alter table social_posts add column if not exists activity text not null default '';
alter table social_posts add column if not exists feeling text not null default '';
alter table social_posts add column if not exists media_kind text not null default 'text';
  -- text | photo | camera | live
alter table social_posts add column if not exists live_status text not null default '';
  -- '' | live | ended
alter table social_posts add column if not exists live_started_at timestamptz;
alter table social_posts add column if not exists live_ended_at timestamptz;
alter table social_posts add column if not exists video_url text not null default '';

create index if not exists social_posts_live_idx on social_posts (live_status, created_at desc)
  where live_status = 'live';

-- Opt-in contact hashes for "people you may know" (never store raw phone book)
create table if not exists social_contact_hashes (
  user_id text not null,
  phone_hash text not null,
  contact_name text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, phone_hash)
);
create index if not exists social_contact_hashes_hash_idx on social_contact_hashes (phone_hash);

-- User's own verified phone hash for matching (from profile phone when they opt in)
alter table profiles add column if not exists phone_hash text not null default '';
alter table profiles add column if not exists contacts_match_opt_in boolean not null default false;
alter table profiles add column if not exists open_feed_visible boolean not null default true;

create table if not exists social_live_viewers (
  post_id text not null,
  viewer_id text not null default '',
  viewer_key text not null,
  joined_at timestamptz not null default now(),
  primary key (post_id, viewer_key)
);

create table if not exists social_activity_catalog (
  id text primary key,
  label text not null,
  icon text not null default '',
  sort_order int not null default 100
);

insert into social_activity_catalog (id, label, icon, sort_order) values
  ('watching', 'Watching', '📺', 10),
  ('listening', 'Listening to', '🎧', 20),
  ('reading', 'Reading', '📖', 30),
  ('traveling', 'Traveling to', '✈️', 40),
  ('eating', 'Eating', '🍽️', 50),
  ('celebrating', 'Celebrating', '🎉', 60),
  ('working', 'Working on', '💼', 70),
  ('playing', 'Playing', '🎮', 80),
  ('exercising', 'Exercising', '🏃', 90),
  ('feeling', 'Feeling', '💭', 100)
on conflict (id) do nothing;
