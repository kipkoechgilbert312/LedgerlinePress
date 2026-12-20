-- Ensure public nav has core top + footer entries (idempotent by href+location)
create table if not exists public_nav_links (
  id text primary key,
  label text not null,
  href text not null,
  location text not null default 'top',
  enabled boolean not null default true,
  sort_order int not null default 100,
  open_new_tab boolean not null default false
);

-- Top discovery
insert into public_nav_links (id, label, href, location, enabled, sort_order)
values
  ('nav_for_you', 'For you', '/', 'top', true, 10),
  ('nav_reporters', 'Community reporters', '/reporters', 'top', true, 20),
  ('nav_jobs', 'CareerBridge', '/jobs', 'top', true, 30),
  ('nav_soko', 'SokoHub', '/classifieds', 'top', true, 40),
  ('nav_heart', 'HeartBridge', '/heartbridge/home', 'top', true, 50),
  ('nav_study', 'StudyHub', '/courses', 'top', true, 60),
  ('nav_events', 'EventsHub', '/events', 'top', true, 70)
on conflict (id) do update set enabled = true, label = excluded.label, href = excluded.href;

-- Footer account / legal
insert into public_nav_links (id, label, href, location, enabled, sort_order)
values
  ('ft_earn', 'Earn', '/earn', 'footer', true, 10),
  ('ft_author', 'Become an author', '/become-author', 'footer', true, 20),
  ('ft_about', 'About', '/about', 'footer', true, 30),
  ('ft_terms', 'Terms', '/terms', 'footer', true, 40),
  ('ft_privacy', 'Privacy', '/privacy', 'footer', true, 50),
  ('ft_contact', 'Contact', '/contact', 'footer', true, 60),
  ('ft_help', 'Help', '/help', 'footer', true, 70),
  ('ft_advertise', 'Advertise', '/advertise', 'footer', true, 80)
on conflict (id) do update set enabled = true, label = excluded.label;
