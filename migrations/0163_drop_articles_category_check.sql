-- Remove rigid category check so admin-configured sections can be stored.
-- App still sanitizes to known slugs when constraint cannot be dropped.
alter table articles drop constraint if exists articles_category_check;
