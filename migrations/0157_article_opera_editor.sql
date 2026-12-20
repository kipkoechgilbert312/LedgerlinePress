alter table articles add column if not exists body_html text not null default '';
alter table articles add column if not exists dek text not null default '';
alter table articles add column if not exists topic text not null default '';
alter table articles add column if not exists photos_json text not null default '[]';
alter table articles add column if not exists editor_kind text not null default 'opera';
alter table articles add column if not exists premium boolean not null default false;
alter table articles add column if not exists monetized boolean not null default false;

-- Ensure direct phone uploads enabled
alter table site_settings add column if not exists allow_image_uploads boolean not null default true;
alter table site_settings add column if not exists allow_image_urls boolean not null default true;
update site_settings set allow_image_uploads = true where id = 1;

-- Preferred public editor modes (admin can toggle list in desk later)
alter table site_settings add column if not exists enabled_editors text not null default 'opera,quill,tinymce';
alter table site_settings add column if not exists preferred_editor text not null default 'opera';
