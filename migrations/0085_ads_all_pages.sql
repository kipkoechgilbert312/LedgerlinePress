-- Admin: ads on all pages, select which ad/partner shows, add more partners

alter table site_settings add column if not exists ads_all_pages_enabled boolean not null default true;
alter table site_settings add column if not exists ads_default_network text not null default 'house';
alter table site_settings add column if not exists ads_global_top_enabled boolean not null default true;
alter table site_settings add column if not exists ads_global_bottom_enabled boolean not null default true;
alter table site_settings add column if not exists ads_global_rail_enabled boolean not null default false;

-- Preferred network per page_key (overrides placement assignment when set)
alter table page_ad_settings add column if not exists network_id text not null default '';
alter table page_ad_settings add column if not exists slot_preference text not null default ''; -- top | bottom | both | inline

-- Ensure table exists even if older migrations skipped
create table if not exists page_ad_settings (
  page_key text primary key,
  ads_enabled boolean not null default true,
  label text not null default '',
  network_id text not null default '',
  slot_preference text not null default 'both',
  updated_at timestamptz not null default now()
);

-- Seed common site pages so every route can show ads
insert into page_ad_settings (page_key, ads_enabled, label, slot_preference) values
  ('global', true, 'All pages (master)', 'both'),
  ('home', true, 'Home', 'both'),
  ('story', true, 'Article / story', 'both'),
  ('category', true, 'Category', 'both'),
  ('search', true, 'Search', 'both'),
  ('community', true, 'Community', 'both'),
  ('open_feed', true, 'Open feed', 'both'),
  ('live', true, 'Live', 'both'),
  ('jobs', true, 'Jobs', 'both'),
  ('directory', true, 'Directory', 'both'),
  ('events', true, 'Events', 'both'),
  ('courses', true, 'Courses', 'both'),
  ('classifieds', true, 'Classifieds', 'both'),
  ('earn', true, 'Earn', 'both'),
  ('account', true, 'Account', 'both'),
  ('about', true, 'About', 'both'),
  ('contact', true, 'Contact', 'both'),
  ('advertise', true, 'Advertise', 'both'),
  ('football', true, 'Football', 'both'),
  ('predictions', true, 'Predictions', 'both'),
  ('careers', true, 'Careers', 'both'),
  ('bookmarks', true, 'Bookmarks', 'both'),
  ('compare', true, 'Compare', 'both'),
  ('footer', true, 'Global footer', 'bottom'),
  ('rail', true, 'Global rail', 'inline')
on conflict (page_key) do update set
  label = excluded.label;

-- Partner add support already in ad_partners; ensure custom rows allowed
alter table ad_partners add column if not exists is_custom boolean not null default false;
