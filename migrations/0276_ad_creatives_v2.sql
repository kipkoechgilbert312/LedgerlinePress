-- Creative fields: advertiser logo, media type (image or video), video link, sponsored text, CTA.
alter table house_ads add column if not exists logo_url text not null default '';
alter table house_ads add column if not exists media_type text not null default 'image';
alter table house_ads add column if not exists video_url text not null default '';
alter table house_ads add column if not exists sponsored_text text not null default '';
alter table house_ads add column if not exists cta_label text not null default 'Learn more';
alter table ad_campaigns add column if not exists logo_url text not null default '';
alter table ad_campaigns add column if not exists media_type text not null default 'image';
alter table ad_campaigns add column if not exists video_url text not null default '';
alter table ad_campaigns add column if not exists sponsored_text text not null default '';
alter table ad_campaigns add column if not exists cta_label text not null default 'Learn more';
