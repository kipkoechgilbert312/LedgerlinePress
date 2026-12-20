-- 0075 admin code drafts + edit audit
create table if not exists admin_code_drafts (
  id text primary key default gen_random_uuid()::text,
  admin_id text not null default '',
  file_path text not null,
  content text not null,
  reason text not null default '',
  status text not null default 'draft', -- draft | applied | discarded
  created_at timestamptz not null default now(),
  applied_at timestamptz,
  unique (file_path, status) -- one active draft per path (status=draft)
);

-- Allow multiple drafts history by using partial unique
alter table admin_code_drafts drop constraint if exists admin_code_drafts_file_path_status_key;
create unique index if not exists admin_code_drafts_one_open
  on admin_code_drafts (file_path) where status = 'draft';

create table if not exists admin_code_edits (
  id text primary key,
  admin_id text not null default '',
  file_path text not null default '',
  reason text not null default '',
  error_log_id text not null default '',
  bytes_written int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists migration_run_errors (
  id text primary key default gen_random_uuid()::text,
  migration_name text not null,
  error_message text not null default '',
  sql_excerpt text not null default '',
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
