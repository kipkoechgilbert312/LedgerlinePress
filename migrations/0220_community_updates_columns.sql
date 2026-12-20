-- Community updates are stored in social_posts. Existing rows keep is_community_update = false,
-- so the Open Feed and every existing query behave as before. Additive and idempotent.
alter table social_posts add column if not exists is_community_update boolean not null default false;
alter table social_posts add column if not exists community_category_id text references community_categories (id) on delete set null;
alter table social_posts add column if not exists location_id text;
alter table social_posts add column if not exists community_kind text not null default 'user';
alter table social_posts add column if not exists source_submission_id text;
alter table social_posts add column if not exists featured_at timestamptz;
alter table social_posts add column if not exists reviewed_by text not null default '';
alter table social_posts add column if not exists reviewed_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'social_posts_community_kind_check') then
    alter table social_posts add constraint social_posts_community_kind_check
      check (community_kind in ('user', 'reporter', 'editorial'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'social_posts_source_submission_unique') then
    alter table social_posts add constraint social_posts_source_submission_unique unique (source_submission_id);
  end if;
end $$;

create index if not exists social_posts_community_feed_idx
  on social_posts (is_community_update, status, created_at);
