-- Admin-managed nav layout: sticky bars, enable/disable chrome, reorder, location
alter table site_nav_links add column if not exists location text not null default 'top';
alter table site_nav_links add column if not exists enabled boolean not null default true;
alter table site_nav_links add column if not exists sort_order int not null default 100;
alter table site_nav_links add column if not exists group_key text not null default ''; -- category grouping
alter table site_nav_links add column if not exists icon text not null default '';
alter table site_nav_links add column if not exists updated_at timestamptz not null default now();

-- Ensure location values include top | footer | both | none
-- Chrome / layout settings (single row)
create table if not exists site_chrome_settings (
  id int primary key default 1 check (id = 1),
  top_nav_enabled boolean not null default true,
  top_nav_sticky boolean not null default true,
  footer_nav_enabled boolean not null default true,
  footer_nav_sticky boolean not null default false,
  show_categories_in_top boolean not null default true,
  show_services_in_top boolean not null default true,
  mobile_menu_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into site_chrome_settings (id) values (1) on conflict do nothing;

-- Seed Services + Buyer if missing
insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order)
values
  ('nav_services', 'Services', '/services', 'top', 'self_serve', true, 48),
  ('nav_buyer', 'My purchases', '/buyer', 'footer', 'self_serve', true, 90),
  ('nav_premium', 'Premium', '/premium', 'top', 'premium', true, 15)
on conflict (id) do nothing;

create index if not exists site_nav_links_loc_sort_idx
  on site_nav_links (location, enabled, sort_order);
