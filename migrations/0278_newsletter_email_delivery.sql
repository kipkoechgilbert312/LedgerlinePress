-- Newsletter email delivery: provider choice, suppression list, send jobs and per-recipient deliveries.
alter table site_settings add column if not exists newsletter_email_provider text not null default 'smtp';

create table if not exists newsletter_unsubscribes (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists newsletter_send_jobs (
  id text primary key,
  issue_id text not null,
  audience text not null check (audience in ('all', 'premium')),
  status text not null default 'queued' check (status in ('queued', 'done')),
  total int not null default 0,
  sent int not null default 0,
  failed int not null default 0,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists newsletter_deliveries (
  id text primary key,
  job_id text not null,
  issue_id text not null,
  email text not null,
  token text not null unique,
  status text not null default 'queued' check (status in ('queued', 'sending', 'sent', 'failed')),
  attempts int not null default 0,
  last_error text not null default '',
  next_attempt_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  unique (issue_id, email)
);
create index if not exists newsletter_deliveries_due on newsletter_deliveries (status, next_attempt_at);

alter table newsletter_issues add column if not exists email_sent_at timestamptz;
