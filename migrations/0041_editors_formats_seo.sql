-- Admin toggles: article/recipe formats + site-wide SEO discovery fields

alter table site_settings add column if not exists recipes_enabled boolean not null default true;
alter table site_settings add column if not exists article_format_enabled boolean not null default true;
alter table site_settings add column if not exists google_site_verification text not null default '';
alter table site_settings add column if not exists bing_site_verification text not null default '';
alter table site_settings add column if not exists yandex_verification text not null default '';
alter table site_settings add column if not exists seo_title_suffix text not null default '';
alter table site_settings add column if not exists organization_description text not null default '';
alter table site_settings add column if not exists organization_same_as text not null default '[]';
alter table site_settings add column if not exists default_og_image text not null default '/og.jpg';
alter table site_settings add column if not exists seo_keywords text not null default '';
-- Ensure editor columns exist (from 0031)
alter table site_settings add column if not exists enabled_editors text not null default '["markdown","richtext","block"]';
alter table site_settings add column if not exists default_editor text not null default 'markdown';
