-- Navigation layout managed by admins: sections, link placement (section, pinned, order), and brand colours.
create table if not exists nav_sections (
  id text primary key,
  title text not null,
  sort_order int not null default 100,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
insert into nav_sections (id, title, sort_order) values
  ('s_news', 'News & Current Affairs', 10),
  ('s_business', 'Business & Markets', 20),
  ('s_careers', 'Careers & Opportunities', 30),
  ('s_people', 'People & Community', 40),
  ('s_learning', 'Learning & Lifestyle', 50),
  ('s_events', 'Events & Entertainment', 60)
on conflict (id) do nothing;

create table if not exists nav_item_placement (
  item_id text primary key,
  section_id text not null default '',
  pinned boolean not null default false,
  sort_order int not null default 100
);

alter table site_chrome_settings add column if not exists brand_header text not null default '#101A2C';
alter table site_chrome_settings add column if not exists brand_accent text not null default '#168BFF';
alter table site_chrome_settings add column if not exists brand_highlight text not null default '#E21D46';
alter table site_chrome_settings add column if not exists brand_divider text not null default '#E5E7EB';
alter table site_chrome_settings add column if not exists brand_text text not null default '#101A2C';
