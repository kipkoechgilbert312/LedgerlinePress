-- Bottom navigation on phones, managed by admins. Kinds: link, home (Refresh while reading), menu (opens the drawer), my_space.
create table if not exists bottom_nav_items (
  id text primary key,
  label text not null,
  icon text not null default 'bookmark',
  href text not null default '/',
  kind text not null default 'link' check (kind in ('link', 'home', 'menu', 'my_space')),
  sort_order int not null default 100,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
insert into bottom_nav_items (id, label, icon, href, kind, sort_order) values
  ('bn_home', 'Home', 'home', '/', 'home', 10),
  ('bn_menu', 'Menu', 'menu', '/', 'menu', 20),
  ('bn_search', 'Search', 'search', '/search', 'link', 30),
  ('bn_space', 'My Space', 'space', '/my-space', 'my_space', 40),
  ('bn_me', 'Me pages', 'me', '/me', 'link', 50)
on conflict (id) do nothing;
