alter table jobs add column if not exists apply_email text not null default '';
alter table jobs add column if not exists apply_url text not null default '';
alter table jobs add column if not exists apply_mode text not null default 'internal';
-- apply_mode: internal | email | url | both
