-- Hope: admin rates and creator studio. Idempotent.
-- Earnings may record Hope engagement. Keeps every kind already in use (list from migration 0217) and adds the Hope kinds.
alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'welcome_bonus', 'invite_bonus', 'deposit_credit',
  'social_view', 'social_like', 'social_comment', 'social_share', 'social_engagement_unit',
  'live_view', 'live_like', 'live_comment', 'live_share', 'live_gift',
  'referral_signup', 'referral_provider', 'referral_customer', 'referral_share',
  'entertainment_manual_credit', 'entertainment', 'activity', 'author_membership',
  'employer_engagement', 'market_sale', 'streak',
  'creator_pool', 'performance_bonus', 'trending_bonus', 'evergreen_bonus', 'recipe_bonus',
  'hope_like', 'hope_comment', 'hope_share'
)) not valid;
-- NOT VALID: existing rows are not re-checked on upgrade (so one unexpected old kind cannot stop the database from starting). New rows are checked.

-- Admin-editable engagement rates for Hope creators (amounts in minor units). Off-by-default rates are not seeded.
insert into hope_reward_rules (id, reward_type, amount_cents, enabled, label) values
  ('hope_like', 'earn_cents', 2, true, 'Like on a Hope story'),
  ('hope_comment', 'earn_cents', 5, true, 'Comment on a Hope story'),
  ('hope_share', 'earn_cents', 8, true, 'Share of a Hope story')
on conflict (id) do nothing;

-- Every admin change to a Hope story is recorded.
create table if not exists hope_moderation_log (
  id text primary key,
  story_id text not null,
  actor_id text,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists hope_moderation_log_story_idx on hope_moderation_log (story_id, created_at desc);
