-- Re-assert profiles.role as a superset of every role the app uses (idempotent).
-- NOT VALID: applies to new/updated rows only, never fails on existing data.
alter table profiles drop constraint if exists profiles_role_check;

alter table profiles add constraint profiles_role_check check (
  role in (
    'subscriber', 'author', 'editor', 'admin', 'super_admin',
    'accountant', 'support', 'technical', 'marketer',
    'career_adviser', 'football_analyst', 'columnist', 'specialist',
    'recipe_chef', 'employer',
    'community_reporter', 'hope_contributor', 'heartbridge',
    'soko_seller', 'open_feed', 'savings', 'seeker', 'business',
    'affiliate', 'event_organizer', 'entertainment', 'advertiser', 'community',
    'career_seeker', 'business_connect'
  )
) not valid;
