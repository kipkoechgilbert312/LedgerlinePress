-- Contributor Studio (Phase 1). Idempotent.
-- Status values on social_posts now include: draft, pending, scheduled, published, rejected, deleted.
alter table social_posts add column if not exists submitted_at timestamptz;
alter table social_posts add column if not exists scheduled_for timestamptz;
alter table social_posts add column if not exists deleted_at timestamptz;
alter table social_posts add column if not exists edited_at timestamptz;
alter table social_posts add column if not exists rejection_reason text not null default '';
alter table social_posts add column if not exists copyright_declared boolean not null default false;

-- Existing submissions count toward the submission limits from their creation time.
update social_posts set submitted_at = created_at
 where submitted_at is null and is_community_update = true and status in ('pending', 'published', 'rejected', 'scheduled');
create index if not exists social_posts_user_submitted_idx on social_posts (user_id, submitted_at desc);

create table if not exists community_post_revisions (
  id text primary key,
  post_id text not null references social_posts (id) on delete cascade,
  editor_id text not null,
  before_body text not null,
  after_body text not null,
  created_at timestamptz not null default now()
);
create index if not exists community_post_revisions_post_idx on community_post_revisions (post_id, created_at desc);

create table if not exists community_appeals (
  id text primary key,
  post_id text not null references social_posts (id) on delete cascade,
  user_id text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'upheld', 'overturned')),
  decided_by text,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists community_appeals_status_idx on community_appeals (status, created_at);
create unique index if not exists community_appeals_one_open_idx on community_appeals (post_id) where status = 'open';

create table if not exists community_comment_flags (
  id text primary key,
  comment_id text not null references social_comments (id) on delete cascade,
  reporter_id text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  decided_by text,
  created_at timestamptz not null default now(),
  unique (comment_id, reporter_id)
);
create index if not exists community_comment_flags_status_idx on community_comment_flags (status, created_at);

-- Every moderation and studio action leaves a row here: who did what, and when.
create table if not exists community_moderation_log (
  id text primary key,
  post_id text not null,
  actor_id text,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists community_moderation_log_post_idx on community_moderation_log (post_id, created_at desc);

alter table profiles add column if not exists pinned_community_post_id text;
