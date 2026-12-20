-- Admin-configured social network credentials + publish log
create table if not exists social_network_credentials (
  id int primary key default 1,
  site_url text not null default '',
  default_og_image text not null default '/og.jpg',
  twitter_enabled boolean not null default false,
  twitter_bearer_token text not null default '',
  twitter_api_key text not null default '',
  twitter_api_secret text not null default '',
  twitter_access_token text not null default '',
  twitter_access_secret text not null default '',
  facebook_enabled boolean not null default false,
  facebook_page_id text not null default '',
  facebook_page_token text not null default '',
  linkedin_enabled boolean not null default false,
  linkedin_access_token text not null default '',
  linkedin_org_id text not null default '',
  updated_at timestamptz not null default now(),
  updated_by text
);

insert into social_network_credentials (id) values (1) on conflict (id) do nothing;

create table if not exists social_publish_log (
  id text primary key,
  network text not null,
  content_type text not null default '',
  content_id text not null default '',
  caption text not null default '',
  status text not null default 'pending',
  remote_id text not null default '',
  error_detail text not null default '',
  actor_id text,
  created_at timestamptz not null default now()
);

create index if not exists social_publish_log_created on social_publish_log (created_at desc);
