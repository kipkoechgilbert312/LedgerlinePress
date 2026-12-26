alter table security_settings add column if not exists home_cache_sec int not null default 60;

-- Bring the product top bar back. Every link stays editable in Desk afterwards.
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
on conflict (id) do update set enabled = true, location = 'top';

update site_chrome_settings set top_nav_enabled = true;
