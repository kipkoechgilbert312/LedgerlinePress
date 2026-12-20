-- The three Phase 1 homepage sections, created as drafts. An administrator assigns categories and
-- publishes them; until then they never appear. Idempotent.
insert into homepage_sections (id, title, subtitle, slot, position, layout, ranking, item_count, min_items, status, created_by, updated_by)
values
  ('seed-what-you-need-to-know', 'What You Need to Know', 'The updates that matter most this week.', 'centre', 10, 'feature', 'featured', 3, 2, 'draft', 'system', 'system'),
  ('seed-happening-in-your-community', 'Happening in Your Community', 'What is going on near you.', 'centre', 20, 'grid', 'newest', 4, 2, 'draft', 'system', 'system'),
  ('seed-the-community-buzz', 'The Community Buzz', 'The conversations people are joining right now.', 'centre', 30, 'list', 'most_discussed', 5, 2, 'draft', 'system', 'system')
on conflict (id) do nothing;
