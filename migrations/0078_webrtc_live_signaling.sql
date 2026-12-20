-- WebRTC live signaling (offer / answer / ICE) for Open Feed live
create table if not exists social_live_sessions (
  post_id text primary key,
  host_id text not null,
  title text not null default '',
  status text not null default 'live', -- live | ended
  viewer_count int not null default 0,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists social_live_signals (
  id text primary key default gen_random_uuid()::text,
  post_id text not null,
  from_id text not null default '',
  to_id text not null default '', -- '' = broadcast to host or all
  kind text not null, -- offer | answer | ice | hangup
  payload text not null default '',
  consumed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists social_live_signals_poll_idx
  on social_live_signals (post_id, to_id, consumed, created_at);

create table if not exists social_live_peers (
  post_id text not null,
  peer_id text not null,
  role text not null default 'viewer', -- host | viewer
  last_seen timestamptz not null default now(),
  primary key (post_id, peer_id)
);
