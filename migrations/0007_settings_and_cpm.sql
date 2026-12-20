-- Global settings: email, SEO, GA, timezone, logos, country CPM, ad slots

alter table site_settings add column if not exists smtp_host text not null default '';
alter table site_settings add column if not exists smtp_port int not null default 587;
alter table site_settings add column if not exists smtp_user text not null default '';
alter table site_settings add column if not exists smtp_password text not null default '';
alter table site_settings add column if not exists smtp_from_email text not null default '';
alter table site_settings add column if not exists smtp_from_name text not null default '';
alter table site_settings add column if not exists smtp_secure boolean not null default true;

alter table site_settings add column if not exists seo_title_suffix text not null default '';
alter table site_settings add column if not exists seo_default_title text not null default '';
alter table site_settings add column if not exists seo_default_description text not null default '';
alter table site_settings add column if not exists seo_keywords text not null default '';
alter table site_settings add column if not exists seo_robots text not null default 'index,follow';
alter table site_settings add column if not exists google_analytics_id text not null default '';
alter table site_settings add column if not exists google_tag_manager_id text not null default '';

alter table site_settings add column if not exists timezone text not null default 'Africa/Nairobi';
alter table site_settings add column if not exists date_format text not null default 'DD MMM YYYY';
alter table site_settings add column if not exists time_format text not null default 'HH:mm';

alter table site_settings add column if not exists favicon_url text not null default '/favicon.svg';
alter table site_settings add column if not exists logo_url text not null default '/logo.png';
alter table site_settings add column if not exists footer_logo_url text not null default '';
alter table site_settings add column if not exists email_logo_url text not null default '';

alter table site_settings add column if not exists ad_header text not null default '';
alter table site_settings add column if not exists ad_in_article text not null default '';
alter table site_settings add column if not exists ad_sidebar text not null default '';
alter table site_settings add column if not exists ad_footer text not null default '';
alter table site_settings add column if not exists ad_sticky text not null default '';
alter table site_settings add column if not exists ad_toc text not null default '';
alter table site_settings add column if not exists adblock_message text not null default 'Please disable your ad blocker to support our writers.';
alter table site_settings add column if not exists adblock_detection boolean not null default false;

alter table site_settings add column if not exists cpm_enabled boolean not null default false;
alter table site_settings add column if not exists cpm_default_cents int not null default 50;
alter table site_settings add column if not exists cpm_by_country text not null default '{}';

alter table site_settings add column if not exists enable_toc boolean not null default true;
alter table site_settings add column if not exists enable_faq_schema boolean not null default true;
alter table site_settings add column if not exists enable_dark_mode boolean not null default true;
alter table site_settings add column if not exists twitter_handle text not null default '';

create table if not exists country_cpm (
  country_code text primary key,
  country_name text not null default '',
  cpm_cents int not null default 50,
  tier int not null default 3,
  updated_at timestamptz not null default now()
);

insert into country_cpm (country_code, country_name, cpm_cents, tier) values
  ('US', 'United States', 250, 1),
  ('GB', 'United Kingdom', 200, 1),
  ('CA', 'Canada', 180, 1),
  ('AU', 'Australia', 180, 1),
  ('DE', 'Germany', 150, 1),
  ('KE', 'Kenya', 40, 3),
  ('NG', 'Nigeria', 35, 3),
  ('UG', 'Uganda', 30, 3),
  ('TZ', 'Tanzania', 30, 3),
  ('IN', 'India', 25, 3)
on conflict (country_code) do nothing;
