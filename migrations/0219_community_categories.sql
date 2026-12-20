-- Community update categories, managed by editors and administrators. Additive and idempotent.
create table if not exists community_categories (
  id text primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  icon text not null default '',
  colour text not null default '',
  sort_order int not null default 100,
  moderation_policy text not null default 'review' check (moderation_policy in ('open', 'review', 'verified_only')),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists community_categories_order_idx on community_categories (enabled, sort_order);
