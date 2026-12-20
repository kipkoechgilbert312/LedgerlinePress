-- Enable/disable public employer registration (admin Features control plane)
create table if not exists feature_registry (
  key text primary key,
  label text not null default '',
  href text not null default '',
  enabled boolean not null default true,
  nav_show boolean not null default false,
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);

insert into feature_registry (key, label, href, enabled, nav_show, sort_order)
values (
  'employer_registration',
  'Employer registration',
  '/register/employer',
  true,
  false,
  40
)
on conflict (key) do nothing;

-- Optional site_settings flag for quick checks
alter table site_settings add column if not exists employer_registration_enabled boolean not null default true;
