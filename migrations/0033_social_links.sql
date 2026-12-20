-- Admin-managed social media / community links (name, URL, icon)
create table if not exists social_links (
  id text primary key,
  name text not null,
  url text not null,
  icon text not null default 'link', -- x | facebook | telegram | youtube | instagram | linkedin | tiktok | whatsapp | github | threads | link
  sort_order int not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists social_links_sort_idx on social_links (enabled, sort_order, name);
