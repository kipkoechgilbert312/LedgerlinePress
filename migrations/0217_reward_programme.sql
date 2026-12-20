-- Creator reward programme: settings, monthly pool runs, bonus allocations.
-- Additive and idempotent. The programme is disabled until an admin turns it on.
create table if not exists reward_programme_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into reward_programme_settings (id) values (1) on conflict (id) do nothing;

create table if not exists creator_pool_runs (
  id text primary key,
  period text not null unique,
  status text not null default 'draft' check (status in ('draft','approved')),
  pool_cents bigint not null default 0,
  allocated_cents bigint not null default 0,
  reserve_cents bigint not null default 0,
  eligible_cents bigint not null default 0,
  rules jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by text not null default ''
);

create table if not exists creator_pool_allocations (
  run_id text not null references creator_pool_runs (id) on delete cascade,
  user_id text not null,
  eligible_cents bigint not null default 0,
  allocated_cents bigint not null default 0,
  capped boolean not null default false,
  below_minimum_cents bigint not null default 0,
  primary key (run_id, user_id)
);

create table if not exists creator_bonus_allocations (
  run_id text not null references creator_pool_runs (id) on delete cascade,
  article_id text not null,
  user_id text not null,
  kind text not null,
  amount_cents bigint not null default 0,
  primary key (run_id, article_id, kind)
);

-- Widen the earnings kinds to include the new reward types, keeping every kind already in use.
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
  'creator_pool', 'performance_bonus', 'trending_bonus', 'evergreen_bonus', 'recipe_bonus'
));
