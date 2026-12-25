-- Security hardening support tables (idempotent)

create table if not exists security_events (
  id text primary key,
  event_type text not null default '',
  ip text not null default '',
  path text not null default '',
  detail text not null default '',
  email_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists security_events_created_idx on security_events (created_at desc);
create index if not exists security_events_type_idx on security_events (event_type, created_at desc);

create table if not exists rate_limit_buckets (
  bucket_key text primary key,
  window_start timestamptz not null default now(),
  hit_count int not null default 0
);

-- Optional: blocked IPs for manual admin bans
create table if not exists security_blocked_ips (
  ip text primary key,
  reason text not null default '',
  created_at timestamptz not null default now(),
  expires_at timestamptz
);
