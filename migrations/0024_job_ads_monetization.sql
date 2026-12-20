-- Monetize job posts + ads between job listings

alter table site_settings add column if not exists jobs_ads_enabled boolean not null default false;
alter table site_settings add column if not exists jobs_ads_every_n int not null default 3;
alter table site_settings add column if not exists jobs_adsense_slot text not null default '';
alter table site_settings add column if not exists jobs_ad_html text not null default '';
-- house / direct ads HTML fallback when not using AdSense slot

alter table site_settings add column if not exists job_post_fee_cents int not null default 0;
alter table site_settings add column if not exists job_premium_fee_cents int not null default 250000;
alter table site_settings add column if not exists job_premium_days int not null default 14;
alter table site_settings add column if not exists job_post_requires_payment boolean not null default false;

alter table jobs add column if not exists listing_paid boolean not null default false;
alter table jobs add column if not exists listing_payment_ref text not null default '';
