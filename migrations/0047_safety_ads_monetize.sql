-- Page delete requests, account delete requests, dashboard ads, monetize-all
alter table site_settings add column if not exists ads_on_dashboards boolean not null default false;
alter table site_settings add column if not exists ads_on_earn boolean not null default true;
alter table site_settings add column if not exists ads_on_author boolean not null default true;
alter table site_settings add column if not exists ads_on_community_always boolean not null default true;
alter table site_settings add column if not exists ads_on_static_pages boolean not null default true;
alter table site_settings add column if not exists monetize_all_posts boolean not null default true;

-- Page soft/hard delete requests (admin must approve)
create table if not exists social_page_delete_requests (
  id text primary key,
  page_id text not null references social_pages (id) on delete cascade,
  requester_id text not null references profiles (user_id) on delete cascade,
  mode text not null check (mode in ('temporary', 'permanent')),
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '',
  resolved_by text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table social_pages add column if not exists deleted_at timestamptz;
alter table social_pages add column if not exists delete_mode text not null default '';

-- Author / user account deletion requests (cannot self-delete)
create table if not exists account_delete_requests (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  reason text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text not null default '',
  resolved_by text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists account_delete_requests_status_idx on account_delete_requests (status, created_at desc);
