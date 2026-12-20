-- Phase 2: communities (interest or location), each with its own identity page, and following. Idempotent.
-- A community is not a category: it is its own record, optionally linked to a category and/or a location.
create table if not exists communities (
  id text primary key,
  slug text not null,
  name text not null,
  description text not null default '',
  kind text not null check (kind in ('interest', 'location')),
  category_id text references community_categories (id) on delete set null,
  location_id text references locations (id) on delete set null,
  status text not null default 'active' check (status in ('active', 'hidden')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists communities_slug_idx on communities (slug);
create index if not exists communities_kind_idx on communities (kind, status);

-- One row per member following a community. Unfollowing deletes the row.
-- Follower identities are never returned to anyone: only counts.
create table if not exists community_follows (
  user_id text not null,
  community_id text not null references communities (id) on delete cascade,
  notify boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, community_id)
);
create index if not exists community_follows_community_idx on community_follows (community_id);

-- An update belongs to at most one community (optional).
alter table social_posts add column if not exists community_id text references communities (id) on delete set null;
create index if not exists social_posts_community_idx on social_posts (community_id, created_at desc);
