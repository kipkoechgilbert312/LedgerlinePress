-- Sample CVs published by admin/employers for the jobs homepage gallery.
create table if not exists sample_cvs (
  id text primary key,
  title text not null,
  category text not null default 'general',
  summary text not null default '',
  guidance text not null default '',
  template_id text not null default 'executive',
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'draft',
  published_by text,
  publisher_role text not null default 'admin',
  company_name text not null default '',
  sort_order int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sample_cvs_status_idx on sample_cvs (status, category);
create index if not exists sample_cvs_pub_idx on sample_cvs (published_at desc);
