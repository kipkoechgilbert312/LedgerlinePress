-- Recipes kitchen fixes (idempotent, safe to re-run):
--  * Top navbar + topics bar: Recipes link is present and enabled.
--  * Me page kitchen group: shows only admin-managed recipe writer guidelines and earnings pages.
--    Guideline copy lives in site_pages (edit in Desk → Pages): recipe_guidelines, recipe_earnings.

insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
values
  ('top_recipes', 'Recipes', '/recipes', 'top', true, 55, 'product'),
  ('topic_recipes', 'Recipes', '/recipes', 'topics', true, 85, 'lifestyle')
on conflict (id) do update set
  href = excluded.href,
  location = excluded.location,
  enabled = true;

update me_directory_links
set enabled = false
where id in ('me_recipes', 'me_food', 'me_post_recipe');

insert into me_directory_links (id, group_key, label, href, summary, page_slug, sort_order, enabled)
values
  (
    'me_kitchen_10_recipe_guidelines', 'kitchen', 'Recipe writer guidelines', '/page/recipe_guidelines',
    'What to write, how to write a clear recipe, photo rules, categories and the review flow.',
    'recipe_guidelines', 10, true
  ),
  (
    'me_kitchen_20_recipe_earnings', 'kitchen', 'Earn with recipes', '/page/recipe_earnings',
    'How recipe chefs earn from approved, published recipes.',
    'recipe_earnings', 20, true
  )
on conflict (id) do update set
  label = excluded.label,
  href = excluded.href,
  summary = excluded.summary,
  page_slug = excluded.page_slug,
  sort_order = excluded.sort_order,
  enabled = true;
