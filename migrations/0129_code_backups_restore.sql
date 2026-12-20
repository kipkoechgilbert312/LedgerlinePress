-- Versioned backups of files edited from the admin dashboard (restore on error)

create table if not exists admin_code_backups (
  id text primary key,
  file_path text not null,
  content text not null,
  reason text not null default '',
  admin_id text not null default '',
  source text not null default 'save', -- save | apply_draft | restore
  created_at timestamptz not null default now()
);
create index if not exists admin_code_backups_path_idx on admin_code_backups (file_path, created_at desc);

-- Ensure edit log can store previous hash for audit
alter table admin_code_edits add column if not exists backup_id text not null default '';
