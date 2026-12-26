-- Top navbar: restore the page links the admin manages, remove "More" and dead links.
-- Idempotent. Links an admin deletes later are not re-added (inserts only when missing).

-- Remove "More" from the top navbar.
delete from site_nav_links
where location = 'top' and (href in ('/more', '/account') or lower(label) = 'more');

-- Fix links that pointed to pages that do not exist.
update site_nav_links set href = '/services' where location = 'top' and href = '/services/cv-builder';
update site_nav_links set href = '/heartbridge' where location = 'top' and href = '/heartbridge/home';

-- Restore the top navbar pages (only when the href is missing from the top navbar).
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
select 'top-' || md5(v.href), v.label, v.href, 'top', true, v.sort_order, 'product'
from (values
  ('For you', '/', 1),
  ('Discover', '/discover', 2),
  ('Community Reporters', '/reporters', 3),
  ('Open Feed', '/open-feed', 4),
  ('News', '/headlines', 5),
  ('Business', '/business', 6),
  ('Pulse', '/quiz', 7),
  ('Events', '/events', 8),
  ('BizConnect', '/directory', 9),
  ('Hope Stories', '/hope', 10),
  ('CV & Services', '/services', 11),
  ('Career Advice', '/career-resources', 12),
  ('Jobs', '/jobs', 13),
  ('Predictions', '/predictions', 14),
  ('Courses', '/courses', 15),
  ('Recipes', '/recipes', 16),
  ('Entertainment', '/entertainment', 17),
  ('HeartBridge', '/heartbridge', 18)
) as v(label, href, sort_order)
where not exists (
  select 1 from site_nav_links s where s.href = v.href and s.location = 'top'
);
