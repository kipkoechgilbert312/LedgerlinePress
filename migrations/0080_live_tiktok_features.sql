-- TikTok-style LIVE: host mute/block, comments on/off, flower gifts (points), match game

-- Session moderation flags
alter table social_live_sessions add column if not exists comments_enabled boolean not null default true;
alter table social_live_sessions add column if not exists gifts_enabled boolean not null default true;
alter table social_live_sessions add column if not exists match_active boolean not null default false;

-- Mute: can still watch, cannot comment until expires (null = whole live)
create table if not exists social_live_mutes (
  post_id text not null,
  user_id text not null,
  muted_by text not null,
  reason text not null default '',
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists social_live_mutes_exp_idx on social_live_mutes (post_id, expires_at);

-- Block from this live (and optionally permanent via social_blocks)
create table if not exists social_live_blocks (
  post_id text not null,
  user_id text not null,
  blocked_by text not null,
  reason text not null default '',
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Hide/delete a comment during live
alter table social_comments add column if not exists hidden boolean not null default false;
alter table social_comments add column if not exists hidden_by text not null default '';

-- Viewer points for gifts (admin can top up; optional earn from engagement later)
create table if not exists user_live_points (
  user_id text primary key,
  points int not null default 0,
  updated_at timestamptz not null default now()
);

-- Gift catalog (flowers etc.) — points cost; host share % set by admin
create table if not exists live_gift_catalog (
  id text primary key,
  name text not null,
  icon text not null default '🌹',
  points_cost int not null default 1,
  host_points int not null default 1, -- credited to host (platform keeps rest)
  sort_order int not null default 100,
  active boolean not null default true
);

insert into live_gift_catalog (id, name, icon, points_cost, host_points, sort_order) values
  ('rose', 'Rose', '🌹', 1, 1, 10),
  ('tulip', 'Tulip', '🌷', 5, 4, 20),
  ('bouquet', 'Bouquet', '💐', 20, 15, 30),
  ('sunflower', 'Sunflower', '🌻', 50, 40, 40),
  ('heart', 'Heart', '💖', 10, 8, 25),
  ('crown', 'Crown', '👑', 100, 80, 50),
  ('fire', 'Fire', '🔥', 30, 24, 35),
  ('star', 'Star', '⭐', 15, 12, 28)
on conflict (id) do nothing;

create table if not exists live_gifts_sent (
  id text primary key default gen_random_uuid()::text,
  post_id text not null,
  from_user_id text not null,
  to_host_id text not null,
  gift_id text not null,
  points_spent int not null,
  host_points int not null,
  created_at timestamptz not null default now()
);
create index if not exists live_gifts_sent_post_idx on live_gifts_sent (post_id, created_at desc);

-- Match game: Red vs Blue (chat picks side; gifts boost team score)
create table if not exists live_match_rounds (
  id text primary key default gen_random_uuid()::text,
  post_id text not null,
  host_id text not null,
  status text not null default 'open', -- open | running | ended
  team_a_label text not null default 'Red',
  team_b_label text not null default 'Blue',
  team_a_score int not null default 0,
  team_b_score int not null default 0,
  winner text not null default '', -- a | b | draw | ''
  started_at timestamptz not null default now(),
  ends_at timestamptz,
  ended_at timestamptz
);
create index if not exists live_match_rounds_post_idx on live_match_rounds (post_id, started_at desc);

create table if not exists live_match_joins (
  round_id text not null,
  user_id text not null,
  team text not null check (team in ('a', 'b')),
  points_contributed int not null default 0,
  joined_at timestamptz not null default now(),
  primary key (round_id, user_id)
);

-- Admin: gift economy
alter table site_settings add column if not exists live_gifts_enabled boolean not null default true;
alter table site_settings add column if not exists live_starter_points int not null default 50;
alter table site_settings add column if not exists live_points_per_cent int not null default 1; -- buy points with wallet cents
alter table site_settings add column if not exists live_match_default_seconds int not null default 120;

-- Earnings kinds for gifts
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
exception when others then null;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'social_view', 'social_like', 'social_comment', 'social_share', 'social_engagement_unit',
  'live_view', 'live_like', 'live_comment', 'live_share',
  'live_gift'
));
