-- Dual image support: URL paste + direct uploads (S3-compatible)
-- Admin can enable/disable each method independently.

alter table site_settings add column if not exists allow_image_urls boolean not null default true;
alter table site_settings add column if not exists allow_image_uploads boolean not null default false;
alter table site_settings add column if not exists s3_endpoint text not null default '';
alter table site_settings add column if not exists s3_bucket text not null default '';
alter table site_settings add column if not exists s3_region text not null default 'auto';
alter table site_settings add column if not exists s3_access_key text not null default '';
alter table site_settings add column if not exists s3_secret_key text not null default '';
alter table site_settings add column if not exists s3_public_base text not null default '';
alter table site_settings add column if not exists max_upload_mb int not null default 4;
