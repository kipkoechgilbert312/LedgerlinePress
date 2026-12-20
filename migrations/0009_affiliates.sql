create table if not exists affiliate_links (
  id text primary key,
  code text not null unique,
  title text not null,
  destination_url text not null,
  network text not null default '',
  disclosure text not null default 'This post may contain affiliate links. We may earn a commission at no extra cost to you.',
  enabled boolean not null default true,
  clicks int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists affiliate_clicks (
  id text primary key,
  link_id text not null references affiliate_links(id) on delete cascade,
  ip text not null default '',
  user_agent text not null default '',
  referrer text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_affiliate_clicks_link on affiliate_clicks(link_id, created_at desc);

alter table site_settings add column if not exists affiliate_disclosure text not null default 'This article may contain affiliate links. We may earn a commission if you buy through them, at no extra cost to you.';
alter table site_settings add column if not exists affiliate_enabled boolean not null default true;
