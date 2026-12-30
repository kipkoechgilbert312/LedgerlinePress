create table if not exists service_catalogue_meta (
  href text primary key,
  status text not null default 'active'
    check (status in ('planned','in development','active','paused','restricted','retired','unavailable')),
  keywords text not null default '',
  updated_by text not null default '',
  updated_at timestamptz not null default now()
);
