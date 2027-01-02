-- Admin-managed scheduled jobs. A one-minute Cron Trigger runs whichever jobs are due.
create table if not exists scheduled_jobs (
  key text primary key,
  label text not null,
  description text not null default '',
  enabled boolean not null default true,
  interval_minutes int not null default 5 check (interval_minutes between 1 and 1440),
  next_run_at timestamptz not null default now(),
  last_run_at timestamptz,
  last_status text not null default '',
  last_error text not null default '',
  last_result text not null default '',
  run_count int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists cron_state (
  id int primary key default 1 check (id = 1),
  last_tick_at timestamptz
);
insert into cron_state (id) values (1) on conflict (id) do nothing;
