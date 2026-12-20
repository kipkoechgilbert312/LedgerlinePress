-- Editor-controlled labels for community updates (Good News, Untold Stories, People Making a Difference).
-- Only staff write these rows. Additive and idempotent.
create table if not exists content_editorial_labels (
  content_type text not null check (content_type in ('community_update')),
  content_id text not null,
  label_key text not null check (label_key in ('good_news', 'untold_story', 'people_making_a_difference', 'community_spotlight')),
  assigned_by text not null default '',
  created_at timestamptz not null default now(),
  primary key (content_type, content_id, label_key)
);
create index if not exists content_editorial_labels_label_idx on content_editorial_labels (label_key, content_type);

-- Sections can now be ranked by editorial label. The label each section shows is stored on the section.
alter table homepage_sections add column if not exists label_key text;
alter table homepage_sections drop constraint if exists homepage_sections_ranking_check;
alter table homepage_sections add constraint homepage_sections_ranking_check
  check (ranking in ('newest', 'featured', 'most_discussed', 'most_shared', 'rising', 'nearby', 'editorial'));
