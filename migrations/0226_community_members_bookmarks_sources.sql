-- Community build, part 2. Idempotent.
-- Meet Your Community: a member is listed only after opting in; withdrawing removes them at once.
create table if not exists community_member_consent (
  user_id text primary key,
  opted_in boolean not null default false,
  consented_at timestamptz,
  withdrawn_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Bookmarks for community updates (separate from article bookmarks).
create table if not exists community_bookmarks (
  user_id text not null,
  post_id text not null references social_posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

-- Second source type for homepage sections: updates (default), jobs, or events.
alter table homepage_sections add column if not exists source_type text not null default 'updates';

-- Community Spotlight is a spotlight layout for editorial sections.
update editorial_sections set layout = 'spotlight' where slug = 'community-spotlight';
