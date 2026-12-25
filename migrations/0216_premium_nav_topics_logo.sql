-- Premium dual navbar: top product bar + topics/categories bar (admin-managed, no hardcoding).
-- Logo visibility already supported via publisher branding / chrome; ensure topics location is seeded.

-- Seed professional topics/category bar (Home, Politics, etc.) — admin can edit/delete/add freely
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
values
  ('topic_home', 'Home', '/', 'topics', true, 10, 'news'),
  ('topic_politics', 'Politics', '/section/politics', 'topics', true, 20, 'news'),
  ('topic_business', 'Business', '/section/business', 'topics', true, 30, 'news'),
  ('topic_tech', 'Technology', '/section/technology', 'topics', true, 40, 'news'),
  ('topic_sports', 'Sports', '/section/sports', 'topics', true, 50, 'news'),
  ('topic_health', 'Health', '/section/health', 'topics', true, 60, 'news'),
  ('topic_education', 'Education', '/section/education', 'topics', true, 70, 'news'),
  ('topic_entertainment', 'Entertainment', '/entertainment', 'topics', true, 80, 'lifestyle'),
  ('topic_local', 'Local', '/section/local', 'topics', true, 90, 'news'),
  ('topic_world', 'World', '/section/world', 'topics', true, 100, 'news'),
  ('topic_opinion', 'Opinion', '/section/opinion', 'topics', true, 110, 'news')
on conflict (id) do update set
  location = excluded.location,
  enabled = true,
  label = excluded.label,
  href = excluded.href,
  sort_order = excluded.sort_order;

-- Ensure product top bar has clean discovery entries (admin-editable)
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
values
  ('top_for_you', 'For you', '/', 'top', true, 10, 'product'),
  ('top_discover', 'Discover', '/discover', 'top', true, 20, 'product'),
  ('top_reporters', 'Community reporters', '/reporters', 'top', true, 30, 'product'),
  ('top_jobs', 'CareerBridge', '/jobs', 'top', true, 40, 'product'),
  ('top_soko', 'SokoHub', '/classifieds', 'top', true, 50, 'product'),
  ('top_heart', 'HeartBridge', '/heartbridge', 'top', true, 60, 'product'),
  ('top_hope', 'Hope', '/hope', 'top', true, 70, 'product'),
  ('top_events', 'EventsHub', '/events', 'top', true, 80, 'product'),
  ('top_biz', 'BizConnect', '/directory', 'top', true, 90, 'product'),
  ('top_study', 'StudyHub', '/courses', 'top', true, 100, 'product')
on conflict (id) do update set
  location = excluded.location,
  enabled = coalesce(site_nav_links.enabled, true),
  label = excluded.label,
  href = excluded.href;

-- Ensure show_categories_in_top controls the topics bar (already in schema)
update site_chrome_settings
set show_categories_in_top = coalesce(show_categories_in_top, true),
    updated_at = now()
where id = 1;
