-- Admin control of navigation, registration and footer hubs.
-- Idempotent: seeds insert only when the href is missing, so links an admin
-- deleted stay deleted on later deploys.

create table if not exists registration_gates (
  key text primary key,
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into registration_gates (key, enabled) values
  ('reader', true), ('author', true), ('employer', true), ('reporter', true),
  ('hope', true), ('heartbridge', true), ('soko', true), ('business', true),
  ('seeker', true), ('openfeed', true), ('wealth', true), ('advertiser', true),
  ('community', true), ('entertainment', true), ('events', true)
on conflict (key) do nothing;

-- Top navbar: every link the navbar shows, so the admin can enable/disable/delete each one.
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
select 'seed-' || md5(v.href || '|' || v.location), v.label, v.href, v.location, true, v.sort_order, 'product'
from (values
  ('For you', '/', 1),
  ('Community Reporters', '/reporters', 2),
  ('Open Feed', '/open-feed', 3),
  ('CareerBridge', '/jobs', 4),
  ('SokoHub', '/classifieds', 5),
  ('BizConnect', '/directory', 6),
  ('StudyHub', '/courses', 7),
  ('EventsHub', '/events', 8),
  ('Pulse', '/quiz', 9),
  ('CV & career services', '/services/cv-builder', 10),
  ('HeartBridge', '/heartbridge/home', 11),
  ('Kenya Tools', '/tools', 12),
  ('Hope Stories', '/hope', 13),
  ('Recipes', '/recipes', 14)
) as v(label, href, sort_order)
where not exists (
  select 1 from site_nav_links s where s.href = v.href and s.location = 'top'
);

-- Footer hubs (also shown on the Explore page). Only added when missing.
insert into site_nav_links (id, label, href, location, enabled, sort_order, group_key)
select 'seed-' || md5(v.href || '|' || v.location), v.label, v.href, v.location, true, v.sort_order, 'hub'
from (values
  ('CareerBridge', '/jobs', 40),
  ('SokoHub', '/classifieds', 41),
  ('BizConnect', '/directory', 42),
  ('StudyHub', '/courses', 43),
  ('EventsHub', '/events', 44),
  ('Pulse', '/quiz', 45),
  ('CV & career services', '/services/cv-builder', 46),
  ('HeartBridge', '/heartbridge/home', 47),
  ('Kenya Tools', '/tools', 48),
  ('Promotions Desk', '/promote', 49)
) as v(label, href, sort_order)
where not exists (
  select 1 from site_nav_links s where s.href = v.href and s.location = 'footer'
);
