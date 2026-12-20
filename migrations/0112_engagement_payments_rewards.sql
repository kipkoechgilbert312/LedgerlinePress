-- ============================================================
-- 0112 Engagement retention, sitewide ads control, bulk payments,
-- payment method rotation (Bybit, Cashia, …), activity rewards,
-- payout detail validation, return-visitor goodies
-- ============================================================

-- Sitewide ad policy (every page)
create table if not exists site_ad_policy (
  id int primary key default 1 check (id = 1),
  ads_enabled boolean not null default true,
  ads_on_homepage boolean not null default true,
  ads_on_articles boolean not null default true,
  ads_on_jobs boolean not null default true,
  ads_on_static boolean not null default true,
  ads_between_paragraphs int not null default 3, -- 0 = off
  ads_sidebar boolean not null default true,
  ads_sticky_mobile boolean not null default true,
  ads_after_related boolean not null default true,
  respect_premium_no_ads boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into site_ad_policy (id) values (1) on conflict do nothing;

-- Presence / active visitors
create table if not exists presence_heartbeats (
  session_id text primary key,
  user_id text not null default '',
  path text not null default '',
  last_seen timestamptz not null default now(),
  meta jsonb not null default '{}'
);
create index if not exists presence_last_seen_idx on presence_heartbeats (last_seen desc);

-- Exit-intent / keep-reading offers shown
create table if not exists engagement_offers (
  id text primary key default gen_random_uuid()::text,
  offer_key text not null unique,
  title text not null,
  body text not null default '',
  cta_label text not null default 'Continue',
  cta_url text not null default '',
  trigger text not null default 'exit_intent', -- exit_intent | idle | end_of_article | return_visit | scroll_depth
  min_seconds int not null default 0,
  enabled boolean not null default true,
  is_premium boolean not null default false,
  priority int not null default 100,
  config jsonb not null default '{}'
);

insert into engagement_offers (offer_key, title, body, cta_label, cta_url, trigger, priority) values
  ('exit_related', 'Before you go — readers also loved this', 'Hand-picked stories matching what you were reading.', 'Keep reading', '', 'exit_intent', 10),
  ('end_article_next', 'Up next for you', 'Continue with a related story, job, or course.', 'Read next', '', 'end_of_article', 20),
  ('return_welcome', 'Welcome back — here is something new', 'Fresh stories and a small thank-you for returning.', 'See what is new', '/', 'return_visit', 5),
  ('idle_nudge', 'Still here? Try this', 'A short read while you decide.', 'Open', '', 'idle', 30),
  ('scroll_deal', 'Deal near the topic you are reading', 'Sponsored pick related to this article.', 'View', '', 'scroll_depth', 40)
on conflict (offer_key) do nothing;

-- Return visitor goodies
create table if not exists return_visit_rewards (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  session_id text not null default '',
  reward_type text not null default 'earn_cents', -- earn_cents | badge | coupon | premium_hours
  amount int not null default 0,
  label text not null default '',
  created_at timestamptz not null default now()
);

-- Activity reward rules (admin configurable — every action can pay)
create table if not exists activity_reward_rules (
  activity_key text primary key,
  label text not null,
  enabled boolean not null default true,
  reward_cents int not null default 0,
  daily_cap int not null default 10, -- max credits per user per day
  requires_auth boolean not null default true,
  description text not null default ''
);

insert into activity_reward_rules (activity_key, label, reward_cents, daily_cap, description) values
  ('page_view', 'Page view', 0, 50, 'Optional micro-reward for browsing'),
  ('article_read', 'Finish article (80%+)', 20, 15, 'Read most of an article'),
  ('like', 'Like', 5, 30, 'Like a story or post'),
  ('comment', 'Comment', 25, 10, 'Visible comment'),
  ('share', 'Share', 15, 10, 'Share action'),
  ('checkin', 'Daily check-in', 50, 1, 'Streak check-in'),
  ('follow_author', 'Follow author', 10, 10, 'Follow a writer'),
  ('follow_topic', 'Follow topic', 5, 10, 'Follow a topic'),
  ('quiz_entry', 'Quiz / prediction entry', 0, 5, 'Usually paid entry; optional small reward'),
  ('referral_signup', 'Referral signup', 500, 20, 'Friend joins via your code'),
  ('referral_first_story', 'Referral first approved story', 1000, 10, 'Referred author publishes'),
  ('tip_sent', 'Send a tip', 0, 20, 'Optional loyalty points'),
  ('profile_complete', 'Complete profile', 100, 1, 'Name, photo, bio filled'),
  ('payout_details_valid', 'Valid payout details', 50, 1, 'Bank/M-Pesa details pass validation'),
  ('return_visit', 'Return visit (same day gap 4h+)', 30, 3, 'Come back later same day')
on conflict (activity_key) do nothing;

create table if not exists activity_reward_log (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  activity_key text not null,
  amount_cents int not null default 0,
  ref_key text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists activity_reward_ref_uq on activity_reward_log (user_id, activity_key, ref_key);
create index if not exists activity_reward_day_idx on activity_reward_log (user_id, activity_key, created_at desc);

-- Payment methods catalog (admin enables; rotation when "full")
create table if not exists payment_method_catalog (
  code text primary key,
  label text not null,
  kind text not null default 'manual', -- stk | redirect | crypto | manual | wallet
  enabled boolean not null default false,
  sort_order int not null default 100,
  config jsonb not null default '{}', -- api keys placeholders, wallet address, etc.
  daily_limit_cents bigint not null default 0, -- 0 = unlimited
  daily_volume_cents bigint not null default 0,
  volume_reset_date date,
  is_full boolean not null default false,
  auto_rotate boolean not null default true,
  instructions text not null default '',
  updated_at timestamptz not null default now()
);

insert into payment_method_catalog (code, label, kind, enabled, sort_order, instructions) values
  ('mpesa_stk', 'M-Pesa STK', 'stk', true, 10, 'Prompt on your phone'),
  ('mpesa_paybill', 'M-Pesa Paybill', 'manual', true, 20, 'Paybill + account number; auto-match on code'),
  ('paypal', 'PayPal', 'redirect', true, 30, 'PayPal transaction ID required'),
  ('bank', 'Bank transfer', 'manual', true, 40, 'Bank reference required'),
  ('paystack', 'Paystack', 'redirect', false, 50, ''),
  ('flutterwave', 'Flutterwave', 'redirect', false, 55, ''),
  ('stripe', 'Stripe', 'redirect', false, 60, ''),
  ('usdt', 'USDT (TRC20/ERC20)', 'crypto', true, 70, 'Send USDT then submit tx hash'),
  ('bybit', 'Bybit Pay / UID', 'crypto', true, 75, 'Pay via Bybit; submit order/UID reference'),
  ('cashia', 'Cashia', 'manual', true, 80, 'Cashia payment reference'),
  ('airtel', 'Airtel Money', 'manual', true, 25, 'Airtel confirmation code'),
  ('wallet', 'Site wallet', 'wallet', true, 5, 'Pay from platform balance'),
  ('card', 'Card', 'redirect', false, 65, '')
on conflict (code) do nothing;

-- Verified external payment events (not guesses — webhook or matched reference)
create table if not exists payment_verifications (
  id text primary key default gen_random_uuid()::text,
  method_code text not null,
  external_ref text not null, -- tx hash, bank ref, paypal id, mpesa receipt
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'detected', -- detected | matched | fulfilled | rejected | duplicate
  order_id text not null default '',
  feature_key text not null default '',
  user_id text not null default '',
  raw jsonb not null default '{}',
  matched_at timestamptz,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  unique (method_code, external_ref)
);
create index if not exists payment_verifications_status_idx on payment_verifications (status, created_at desc);

-- Bulk approval batches
create table if not exists payment_bulk_batches (
  id text primary key default gen_random_uuid()::text,
  created_by text not null default '',
  filter_method text not null default '',
  only_detected boolean not null default true,
  total_count int not null default 0,
  approved_count int not null default 0,
  skipped_count int not null default 0,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Payout detail validation
create table if not exists payout_detail_rules (
  method text primary key, -- mpesa | bank | paypal | usdt | bybit
  enabled boolean not null default true,
  pattern text not null default '', -- regex
  min_length int not null default 5,
  max_length int not null default 80,
  hint text not null default ''
);

insert into payout_detail_rules (method, pattern, min_length, max_length, hint) values
  ('mpesa', '^(?:254|0)7[0-9]{8}$', 10, 12, 'Kenyan M-Pesa: 07XXXXXXXX or 2547XXXXXXXX'),
  ('bank', '^[0-9]{6,20}$', 6, 20, 'Account number digits only; add bank name in note'),
  ('paypal', '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$', 6, 80, 'Valid PayPal email'),
  ('usdt', '^[a-zA-Z0-9]{20,80}$', 20, 80, 'Wallet address'),
  ('bybit', '^[A-Za-z0-9_\\-]{4,40}$', 4, 40, 'Bybit UID or pay reference')
on conflict (method) do nothing;

alter table profiles add column if not exists payout_method text not null default '';
alter table profiles add column if not exists payout_details text not null default '';
alter table profiles add column if not exists payout_details_valid boolean not null default false;
alter table profiles add column if not exists payout_details_hint text not null default '';
alter table profiles add column if not exists auto_withdraw boolean not null default false;
alter table profiles add column if not exists min_auto_withdraw_cents int not null default 50000;

-- Contextual "never leave" related content cache key optional
create table if not exists related_content_rules (
  id text primary key default gen_random_uuid()::text,
  source_category text not null default '',
  source_keyword text not null default '',
  target_type text not null default 'article', -- article | job | course | classified | premium_cta | deal
  target_category text not null default '',
  weight int not null default 10,
  enabled boolean not null default true
);

insert into related_content_rules (source_category, target_type, target_category, weight) values
  ('career', 'job', 'career', 20),
  ('career', 'course', 'career', 15),
  ('career', 'article', 'career', 10),
  ('football', 'article', 'football', 20),
  ('business', 'tender', 'business', 15),
  ('business', 'article', 'markets', 10),
  ('tech', 'course', 'tech', 12),
  ('health', 'article', 'health', 10)
on conflict do nothing;

-- Admin migration runner log
create table if not exists admin_migration_runs (
  id text primary key default gen_random_uuid()::text,
  filename text not null,
  status text not null default 'ok',
  detail text not null default '',
  run_by text not null default '',
  created_at timestamptz not null default now()
);
