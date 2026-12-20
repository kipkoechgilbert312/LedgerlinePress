-- Enable phone uploads by default (local public/uploads storage; S3 optional)
alter table site_settings add column if not exists allow_image_uploads boolean not null default true;
alter table site_settings add column if not exists allow_image_urls boolean not null default true;
alter table site_settings add column if not exists max_upload_mb int not null default 8;

update site_settings set
  allow_image_uploads = true,
  allow_image_urls = coalesce(allow_image_urls, true),
  max_upload_mb = greatest(coalesce(max_upload_mb, 8), 8)
where id = 1;
