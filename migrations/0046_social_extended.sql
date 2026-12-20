-- Reports, blocks, inbox, pages/groups, reels, profile lock, media policy
-- Idempotent

alter table site_settings add column if not exists social_max_post_words int not null default 800;
alter table site_settings add column if not exists social_allow_images boolean not null default true;
alter table site_settings add column if not exists social_allow_short_video boolean not null default true;
alter table site_settings add column if not exists social_allow_drama_video boolean not null default false;
alter table site_settings add column if not exists social_max_video_seconds int not null default 90;
alter table site_settings add column if not exists social_payout_notify_admin boolean not null default true;

alter table profiles add column if not exists profile_locked boolean not null default false;
alter table profiles add column if not exists profile_photo_public boolean not null default true;
alter table profiles add column if not exists social_banned boolean not null default false;
alter table profiles add column if not exists social_ban_reason text not null default '';

-- Extend social_posts media
alter table social_posts add column if not exists video_url text not null default '';
alter table social_posts add column if not exists media_kind text not null default 'text'
  check (media_kind in ('text', 'image', 'short_video', 'drama_video', 'reel'));
alter table social_posts add column if not exists page_id text;
alter table social_posts add column if not exists group_id text;
alter table social_posts add column if not exists shared_post_id text;
alter table social_posts add column if not exists shared_page_id text;
alter table social_posts add column if not exists word_count int not null default 0;

-- Reports
create table if not exists social_reports (
  id text primary key,
  reporter_id text not null references profiles (user_id) on delete cascade,
  target_type text not null check (target_type in ('post', 'user', 'message', 'page', 'group', 'comment')),
  target_id text not null,
  reason text not null default '',
  detail text not null default '',
  status text not null default 'open' check (status in ('open', 'reviewing', 'actioned', 'dismissed')),
  admin_note text not null default '',
  resolved_by text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists social_reports_status_idx on social_reports (status, created_at desc);

-- Blocks
create table if not exists social_blocks (
  blocker_id text not null references profiles (user_id) on delete cascade,
  blocked_id text not null references profiles (user_id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

-- Inbox / DM
create table if not exists social_conversations (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists social_conversation_members (
  conversation_id text not null references social_conversations (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  last_read_at timestamptz,
  primary key (conversation_id, user_id)
);

create table if not exists social_messages (
  id text primary key,
  conversation_id text not null references social_conversations (id) on delete cascade,
  sender_id text not null references profiles (user_id) on delete cascade,
  body text not null default '',
  status text not null default 'visible' check (status in ('visible', 'hidden', 'deleted')),
  created_at timestamptz not null default now()
);
create index if not exists social_messages_conv_idx on social_messages (conversation_id, created_at);

-- Pages
create table if not exists social_pages (
  id text primary key,
  owner_id text not null references profiles (user_id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text not null default '',
  avatar_url text not null default '',
  cover_url text not null default '',
  category text not null default 'general',
  status text not null default 'active' check (status in ('active', 'banned', 'pending')),
  ban_reason text not null default '',
  followers int not null default 0,
  allow_images boolean not null default true,
  allow_short_video boolean not null default true,
  allow_drama_video boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists social_pages_owner_idx on social_pages (owner_id);

create table if not exists social_page_follows (
  page_id text not null references social_pages (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (page_id, user_id)
);

-- Groups
create table if not exists social_groups (
  id text primary key,
  owner_id text not null references profiles (user_id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text not null default '',
  avatar_url text not null default '',
  privacy text not null default 'public' check (privacy in ('public', 'private')),
  status text not null default 'active' check (status in ('active', 'banned', 'pending')),
  ban_reason text not null default '',
  members int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists social_group_members (
  group_id text not null references social_groups (id) on delete cascade,
  user_id text not null references profiles (user_id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  status text not null default 'active' check (status in ('active', 'pending', 'banned')),
  created_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

-- Invites to page/group
create table if not exists social_entity_invites (
  id text primary key,
  entity_type text not null check (entity_type in ('page', 'group')),
  entity_id text not null,
  inviter_id text not null references profiles (user_id) on delete cascade,
  invitee_id text references profiles (user_id) on delete set null,
  invite_code text not null unique,
  status text not null default 'open' check (status in ('open', 'accepted', 'expired')),
  created_at timestamptz not null default now()
);

-- Admin payout-ready queue snapshot
create table if not exists social_payout_alerts (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  balance_cents int not null,
  period text not null,
  status text not null default 'open' check (status in ('open', 'seen', 'paid')),
  created_at timestamptz not null default now(),
  unique (user_id, period)
);
