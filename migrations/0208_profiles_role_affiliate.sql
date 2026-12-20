-- Allow the affiliate service role (and other service roles already in use).
alter table profiles drop constraint if exists profiles_role_check;

alter table profiles add constraint profiles_role_check check (
  role in (
    'subscriber', 'author', 'editor', 'admin', 'super_admin',
    'accountant', 'support', 'technical', 'marketer',
    'career_adviser', 'football_analyst', 'columnist', 'specialist',
    'recipe_chef', 'employer',
    'community_reporter', 'hope_contributor', 'heartbridge',
    'soko_seller', 'open_feed', 'savings', 'seeker', 'business',
    'affiliate', 'event_organizer', 'entertainment', 'advertiser', 'community'
  )
);
