-- Header controls managed from the admin: search and account visibility, and how many top links show before "More".
alter table site_chrome_settings add column if not exists show_search boolean not null default true;
alter table site_chrome_settings add column if not exists show_account boolean not null default true;
alter table site_chrome_settings add column if not exists top_nav_visible_count int not null default 8
  check (top_nav_visible_count between 4 and 14);
