-- ============================================================
-- 0059 Idle logout, auth gates, prediction pools, savings products,
-- messaging, site errors, soft verification copy defaults
-- ============================================================

alter table site_settings add column if not exists site_public_url text not null default 'https://www.ledgerlinepress.com';
alter table site_settings add column if not exists registration_enabled boolean not null default true;
alter table site_settings add column if not exists login_enabled boolean not null default true;
alter table site_settings add column if not exists idle_logout_seconds int not null default 60; -- admin configurable; user requested 1 min
alter table site_settings add column if not exists idle_logout_enabled boolean not null default true;

-- Soften default how-it-works text where needed is code-side

-- Football prediction pools (stake → potential payout; admin-managed)
create table if not exists match_fixtures (
  id text primary key default gen_random_uuid()::text,
  external_id text not null default '',
  league text not null default '',
  home_team text not null,
  away_team text not null,
  kickoff_at timestamptz,
  status text not null default 'scheduled', -- scheduled | live | finished | cancelled
  home_score int,
  away_score int,
  minute int not null default 0,
  source text not null default 'manual', -- manual | api
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists match_fixtures_kickoff_idx on match_fixtures (kickoff_at desc);

create table if not exists prediction_markets (
  id text primary key default gen_random_uuid()::text,
  fixture_id text not null,
  market_type text not null, -- winner | score_0_15 | score_15_30 | exact_score | both_score | over_under
  title text not null,
  options_json text not null default '[]', -- [{key,label}]
  stake_cents int not null default 50000, -- e.g. 500 KES
  payout_cents int not null default 500000, -- e.g. 5000 KES if correct
  status text not null default 'open', -- open | locked | settled | cancelled
  auto_settled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists prediction_bets (
  id text primary key default gen_random_uuid()::text,
  market_id text not null,
  fixture_id text not null,
  user_id text not null,
  option_key text not null,
  stake_cents int not null default 0,
  potential_payout_cents int not null default 0,
  status text not null default 'pending', -- pending | won | lost | refunded | cancelled
  payment_status text not null default 'unpaid', -- unpaid | paid | refunded
  payment_method text not null default '',
  payment_ref text not null default '',
  paid_at timestamptz,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists prediction_bets_user_idx on prediction_bets (user_id, created_at desc);

-- Savings products + shares
alter table savings_products add column if not exists product_type text not null default 'save';
alter table savings_products add column if not exists min_cents int not null default 10000;
alter table savings_products add column if not exists target_return_bps int not null default 0;
alter table savings_products add column if not exists share_price_cents int not null default 0;
alter table savings_products add column if not exists manager_user_id text not null default '';
alter table savings_products add column if not exists enabled boolean not null default true;
alter table savings_products add column if not exists terms_md text not null default '';

create table if not exists savings_products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  description text not null default '',
  product_type text not null default 'save', -- save | shares | fixed | goal
  min_cents int not null default 10000,
  target_return_bps int not null default 0, -- basis points display only
  share_price_cents int not null default 0, -- for shares products
  manager_user_id text not null default '',
  enabled boolean not null default true,
  sort_order int not null default 100,
  terms_md text not null default '',
  created_at timestamptz not null default now()
);

insert into savings_products (id, name, slug, description, product_type, min_cents, target_return_bps, share_price_cents, sort_order, terms_md) values
  ('sp_flex', 'Flexible save', 'flexible-save', 'Put aside money and withdraw per product rules.', 'save', 10000, 0, 0, 10, 'Flexible savings product. Terms set by platform.'),
  ('sp_fixed', 'Fixed goal', 'fixed-goal', 'Save toward a named goal.', 'goal', 50000, 0, 0, 20, 'Goal-based saving.'),
  ('sp_shares', 'Community shares', 'community-shares', 'Buy platform community shares at the listed price.', 'shares', 10000, 0, 10000, 30, 'Shares are not a regulated investment product unless stated. Admin sets price and rules.')
on conflict (id) do nothing;

create table if not exists savings_share_holdings (
  id text primary key default gen_random_uuid()::text,
  product_id text not null,
  user_id text not null,
  shares int not null default 0,
  amount_cents int not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

-- Messaging (in-app + future SMS API hooks)
create table if not exists message_threads (
  id text primary key default gen_random_uuid()::text,
  subject text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists message_participants (
  thread_id text not null,
  user_id text not null,
  last_read_at timestamptz,
  primary key (thread_id, user_id)
);
create table if not exists in_app_messages (
  id text primary key default gen_random_uuid()::text,
  thread_id text not null,
  sender_id text not null default '',
  body text not null,
  channel text not null default 'in_app', -- in_app | sms | email
  phone_dest text not null default '',
  status text not null default 'sent', -- sent | delivered | failed
  created_at timestamptz not null default now()
);
create index if not exists in_app_messages_thread_idx on in_app_messages (thread_id, created_at);

-- Site error log for admin dashboard
create table if not exists site_error_logs (
  id text primary key default gen_random_uuid()::text,
  level text not null default 'error', -- error | warn | info
  source text not null default '',
  message text not null,
  stack text not null default '',
  path text not null default '',
  user_id text not null default '',
  meta_json text not null default '{}',
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists site_error_logs_created_idx on site_error_logs (created_at desc);

-- Open feed enhancements flags (admin)
alter table site_settings add column if not exists feed_polls_enabled boolean not null default true;
alter table site_settings add column if not exists feed_reactions_enabled boolean not null default true;
alter table site_settings add column if not exists feed_trending_enabled boolean not null default true;
