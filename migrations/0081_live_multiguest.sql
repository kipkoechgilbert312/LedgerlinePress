-- TikTok-style multi-guest: host enables seats, viewers request (+), host accept/invite/kick

alter table social_live_sessions add column if not exists multiguest_enabled boolean not null default false;
alter table social_live_sessions add column if not exists multiguest_policy text not null default 'everyone';
  -- off | everyone | followers
alter table social_live_sessions add column if not exists multiguest_max int not null default 4;
alter table social_live_sessions add column if not exists multiguest_layout text not null default 'grid';
  -- grid | panel

-- Guest seats / requests
create table if not exists social_live_guests (
  post_id text not null,
  user_id text not null,
  status text not null default 'pending', -- pending | invited | active | declined | left | kicked
  mode text not null default 'video', -- video | audio
  seat int not null default 0,
  requested_at timestamptz not null default now(),
  accepted_at timestamptz,
  left_at timestamptz,
  primary key (post_id, user_id)
);
create index if not exists social_live_guests_status_idx
  on social_live_guests (post_id, status, requested_at);

-- Peers role already supports host | viewer — guests use role = 'guest' in social_live_peers
-- (no schema change required; application sets role)
