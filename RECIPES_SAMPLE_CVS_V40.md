# Recipes kitchen and Sample CVs: rebuilt and wired to the public site (v40)

## Recipes kitchen (admin) → recipes page (public)
Found: the public recipes page never read the admin's categories, so categories and their
assignments did not appear on the site. Fixed:
- Every enabled category becomes a section on /recipes, filled with its live recipes, ordered
  by the category's display order. Categories with no live recipes are hidden.
- Publishing requires at least one ingredient and one method step. The server refuses otherwise
  and says which is missing.
- A recipe's category can be cleared (before, "No category" silently did nothing).
- Every action shows success or the real error (before, failures were silent).
- Category rows are edited in place, with Save, Show/Hide and two-step Delete. Deleting says how
  many published recipes will leave the section.
- Charts: views by category and recipes per category. Summary tiles for published recipes,
  awaiting review, shown categories and total views.

## Sample CVs (admin) → jobs page (public)
Found: a category deactivated in the admin still showed its published samples, and deleting a
category left its samples without one. Fixed:
- Only samples in active categories are published on /jobs.
- Deleting a category moves its samples to General professional. General itself cannot be
  deleted, because it is the fallback.
- The jobs page shows the category's name (for example "IT CV"), not its key ("it").
- Publish and Unpublish on every sample row. Unpublish keeps the display order (before it reset it
  to 0). Two-step Delete. Category rows are renamed in place, with Show/Hide.
- Charts: samples per category and published against draft. The editor is unchanged.

## Files
- src/lib/news/recipes.server.ts: category sections on the public hub
- src/lib/news/recipe-admin.server.ts: publish check, clear category
- src/components/recipe-kitchen-admin-panel.tsx (rebuilt)
- src/lib/news/sample-cvs.server.ts: active-category filter, re-home on delete
- src/components/sample-cvs-admin-panel.tsx (categories and samples rebuilt)
- src/components/jobs-sample-cvs.tsx: category labels

## How to check it works (the database and app were not available here)
1. Recipes kitchen: create a category, then approve a recipe with ingredients and steps and assign it
   to that category. Open /recipes and confirm a section with that title and recipe.
2. Recipes kitchen: try to publish a recipe with no ingredients. It should be refused with a message.
3. Recipes kitchen: hide the category. Its section should disappear from /recipes.
4. Sample CVs: publish a sample. Open /jobs and confirm it appears under its category's name.
5. Sample CVs: hide that category. Its samples should disappear from /jobs.
6. Sample CVs: delete a category that has samples. Those samples should move to General professional.
