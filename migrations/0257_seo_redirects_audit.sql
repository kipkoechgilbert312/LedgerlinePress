create table if not exists seo_path_redirects (
  from_path text primary key,
  to_path text not null,
  created_at timestamptz not null default now()
);
create table if not exists seo_audit_log (
  id serial primary key,
  changed_by text not null default '',
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
