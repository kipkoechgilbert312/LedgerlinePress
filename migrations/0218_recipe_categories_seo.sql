-- Recipe categories (admin-managed) + SEO helpers for discoverability.
-- Sample content remains non-destructive (see 0217 ON CONFLICT DO NOTHING).

create table if not exists recipe_categories (
  id text primary key,
  slug text not null unique,
  label text not null,
  description text not null default '',
  sort_order int not null default 100,
  enabled boolean not null default true,
  seo_title text not null default '',
  seo_description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recipe_categories_enabled_idx
  on recipe_categories (enabled, sort_order);

insert into recipe_categories (id, slug, label, description, sort_order, enabled) values
  ('rc_breakfast', 'breakfast', 'Breakfast', 'Morning plates and tea-time treats', 10, true),
  ('rc_lunch', 'lunch', 'Lunch', 'Midday meals', 20, true),
  ('rc_dinner', 'dinner', 'Dinner', 'Main courses for the evening table', 30, true),
  ('rc_side', 'side', 'Sides', 'Ugali, greens, salads and more', 40, true),
  ('rc_snack', 'snack', 'Snacks', 'Samosas, bites and party food', 50, true),
  ('rc_dessert', 'dessert', 'Desserts', 'Sweet finishes', 60, true),
  ('rc_drink', 'drink', 'Drinks', 'Chai, juices and coolers', 70, true),
  ('rc_kenyan', 'kenyan', 'Kenyan classics', 'Heritage favourites', 80, true),
  ('rc_coastal', 'coastal', 'Coastal', 'Coconut, fish and Swahili flavours', 90, true),
  ('rc_quick', 'quick', 'Quick meals', 'Under 30 minutes', 100, true)
on conflict (id) do nothing;

-- Optional link from articles to recipe category slug (non-destructive)
alter table articles add column if not exists recipe_category_slug text not null default '';

create index if not exists articles_recipe_format_idx
  on articles (post_format, status, published_at desc)
  where post_format = 'recipe';

create index if not exists articles_recipe_category_idx
  on articles (recipe_category_slug)
  where post_format = 'recipe' and recipe_category_slug <> '';
