-- Reviewer signals on community submissions: spam flags and a possible earlier duplicate.
-- Signals only; they never publish or reject an update. Idempotent.
alter table social_posts add column if not exists moderation_flags text not null default '';
alter table social_posts add column if not exists possible_duplicate_of text;
