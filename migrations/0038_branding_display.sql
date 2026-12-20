-- Header branding toggles: logo, site name, tagline visibility
alter table site_settings add column if not exists show_logo boolean not null default true;
alter table site_settings add column if not exists show_site_name boolean not null default true;
alter table site_settings add column if not exists show_tagline boolean not null default true;
-- Prefer SVG logo asset shipped with the app
update site_settings set logo_url = '/logo.svg' where logo_url in ('', '/logo.png') or logo_url is null;
