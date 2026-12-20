-- Community photos (Phase 1 addition). Up to three photos per update, each placed between paragraphs.
-- placement 0 = above the text; placement n = after paragraph n. Idempotent.
create table if not exists community_post_media (
  id text primary key,
  post_id text not null references social_posts (id) on delete cascade,
  url text not null,
  placement int not null default 0,
  position int not null default 0,
  copyright_declared boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists community_post_media_post_idx on community_post_media (post_id, placement, position);
