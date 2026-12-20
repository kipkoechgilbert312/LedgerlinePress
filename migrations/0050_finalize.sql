-- Finalization: geo registration, polls, rooms, security, maintenance, traffic alerts
alter table site_settings add column if not exists registration_scope text not null default 'worldwide'
  check (registration_scope in ('worldwide', 'kenya_only', 'custom'));
alter table site_settings add column if not exists registration_countries text not null default '';
alter table site_settings add column if not exists polls_enabled boolean not null default true;
alter table site_settings add column if not exists chatroom_enabled boolean not null default true;
alter table site_settings add column if not exists chatroom_paid boolean not null default false;
alter table site_settings add column if not exists chatroom_price_cents int not null default 0;
alter table site_settings add column if not exists chatroom_period_days int not null default 30;
alter table site_settings add column if not exists chatroom_title text not null default 'Community chat';
alter table site_settings add column if not exists chatroom_description text not null default '';
alter table site_settings add column if not exists football_room_enabled boolean not null default true;
alter table site_settings add column if not exists football_room_paid boolean not null default false;
alter table site_settings add column if not exists football_room_price_cents int not null default 0;
alter table site_settings add column if not exists football_room_period_days int not null default 30;
alter table site_settings add column if not exists football_room_title text not null default 'Football updates';
alter table site_settings add column if not exists football_room_description text not null default '';
alter table site_settings add column if not exists traffic_alert_threshold int not null default 10000;
alter table site_settings add column if not exists traffic_alert_enabled boolean not null default true;
alter table site_settings add column if not exists auto_cleanup_enabled boolean not null default true;
alter table site_settings add column if not exists auto_cleanup_hour int not null default 3;
alter table site_settings add column if not exists device_verify_enabled boolean not null default true;
alter table site_settings add column if not exists block_all_users boolean not null default false;

-- Polls
create table if not exists polls (
  id text primary key,
  article_id text,
  social_post_id text,
  question text not null,
  status text not null default 'open' check (status in ('open', 'closed', 'hidden')),
  allow_change boolean not null default true,
  created_by text,
  created_at timestamptz not null default now()
);

create table if not exists poll_options (
  id text primary key,
  poll_id text not null references polls (id) on delete cascade,
  label text not null,
  image_url text not null default '',
  sort_order int not null default 0,
  votes int not null default 0
);

create table if not exists poll_votes (
  poll_id text not null references polls (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  option_id text not null references poll_options (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- Rooms (chat + football)
create table if not exists rooms (
  id text primary key,
  kind text not null check (kind in ('chat', 'football')),
  title text not null,
  description text not null default '',
  benefits text not null default '',
  paid boolean not null default false,
  price_cents int not null default 0,
  period_days int not null default 30,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists room_topics (
  id text primary key,
  room_id text not null references rooms (id) on delete cascade,
  title text not null,
  sort_order int not null default 0
);

create table if not exists room_messages (
  id text primary key,
  room_id text not null references rooms (id) on delete cascade,
  topic_id text,
  user_id text not null references profiles (user_id) on delete cascade,
  body text not null default '',
  image_url text not null default '',
  status text not null default 'visible' check (status in ('visible', 'hidden', 'deleted')),
  created_at timestamptz not null default now()
);
create index if not exists room_messages_room_idx on room_messages (room_id, created_at desc);

create table if not exists room_subscriptions (
  id text primary key,
  room_id text not null references rooms (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'expired', 'cancelled')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  unique (room_id, user_id)
);

-- Security: login devices / locations
create table if not exists login_devices (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  device_hash text not null,
  user_agent text not null default '',
  ip_address text not null default '',
  country_code text not null default '',
  city text not null default '',
  trusted boolean not null default false,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, device_hash)
);

create table if not exists device_verifications (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  device_hash text not null,
  code text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- Traffic samples for admin alerts
create table if not exists traffic_samples (
  id text primary key,
  path text not null default '/',
  ip_hash text not null default '',
  country_code text not null default '',
  user_id text,
  created_at timestamptz not null default now()
);
create index if not exists traffic_samples_created_idx on traffic_samples (created_at desc);

-- Site content pages (legal / about) upserts via app
create table if not exists site_pages (
  slug text primary key,
  title text not null,
  summary text not null default '',
  body_md text not null default '',
  updated_at timestamptz not null default now()
);
