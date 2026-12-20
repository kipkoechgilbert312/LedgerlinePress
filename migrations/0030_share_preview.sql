-- Social share preview: custom share text + dedicated share image
alter table articles add column if not exists share_description text not null default '';
alter table articles add column if not exists share_image text not null default '';
