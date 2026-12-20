-- Show already-published Community Reporter submissions as community updates.
-- Idempotent: the reporter category and each projected row are created only once.
insert into community_categories (id, slug, name, description, icon, colour, sort_order, moderation_policy, enabled)
values ('reporter-stories', 'reporter-stories', 'Reporter stories', 'Stories from verified community reporters.', '', '', 5, 'open', true)
on conflict (id) do nothing;

insert into social_posts (id, user_id, body, image_url, category, status, is_community_update,
  community_category_id, community_kind, source_submission_id, created_at, updated_at)
select 'rs-' || s.id,
       s.user_id,
       left(trim(coalesce(s.title, '') || E'\n\n' || coalesce(s.body, '')), 4000),
       '',
       'reporter',
       'published',
       true,
       'reporter-stories',
       'reporter',
       s.id,
       coalesce(s.published_at, s.created_at, now()),
       now()
from community_reporter_submissions s
where s.status = 'published'
on conflict (source_submission_id) do nothing;
