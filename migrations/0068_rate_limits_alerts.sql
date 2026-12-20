-- Rate limits + saved search alert queue

alter table site_settings add column if not exists rate_limit_enabled boolean not null default true;
alter table site_settings add column if not exists rate_limit_window_sec int not null default 60;
alter table site_settings add column if not exists rate_limit_max_requests int not null default 120;
alter table site_settings add column if not exists rate_limit_search_max int not null default 40;
alter table site_settings add column if not exists rate_limit_api_max int not null default 60;

create table if not exists rate_limit_buckets (
  bucket_key text primary key,
  window_start timestamptz not null default now(),
  hit_count int not null default 0
);

create table if not exists saved_search_alerts_sent (
  id text primary key default gen_random_uuid()::text,
  search_id text not null,
  user_id text not null,
  service_id text not null default '',
  sent_at timestamptz not null default now()
);
create index if not exists saved_search_alerts_search_idx on saved_search_alerts_sent (search_id, sent_at desc);

-- Ensure notifications table can hold alert kind (best-effort; may already exist)
-- no-op if notifications schema differs
