-- ============================================================
-- 0066 Social: quote backgrounds, engagement thresholds,
-- follow hashtags, monetize @ 1000+, auto monthly batch payouts
-- ============================================================

-- Comment threading
alter table social_comments add column if not exists parent_id text not null default '';
create index if not exists social_comments_parent_idx on social_comments (post_id, parent_id, created_at);

-- Quote-style short posts (Facebook-like colored backgrounds)
alter table social_posts add column if not exists post_kind text not null default 'normal'; -- normal | quote
alter table social_posts add column if not exists quote_bg text not null default ''; -- solid/gradient key
alter table social_posts add column if not exists quote_fg text not null default ''; -- text color optional
alter table social_posts add column if not exists hashtags text not null default ''; -- space-separated tags without #

-- Engagement totals for threshold payouts
alter table social_posts add column if not exists engagement_total int not null default 0;
-- engagement_total maintained as views+likes+comments+shares (approx)

-- Monetization & engagement admin settings
alter table site_settings add column if not exists social_monetize_min_followers int;
-- raise default for new installs; existing rows updated below
update site_settings set social_monetize_min_followers = 1000
  where social_monetize_min_followers is null or social_monetize_min_followers < 1000;

alter table site_settings add column if not exists social_engagement_unit int not null default 5000;
-- pay author once per N engagement points on a post (when monetized)
alter table site_settings add column if not exists social_rate_engagement_unit_cents int not null default 100;
alter table site_settings add column if not exists social_auto_batch_enabled boolean not null default true;
alter table site_settings add column if not exists social_auto_batch_day int not null default 28;
alter table site_settings add column if not exists social_min_withdraw_cents int not null default 50000;
alter table site_settings add column if not exists social_user_withdraw_enabled boolean not null default false;
-- users cannot self-withdraw unless admin flips this on
alter table site_settings add column if not exists social_quote_max_chars int not null default 280;
alter table site_settings add column if not exists social_open_feed_enabled boolean not null default true;

-- Ensure profiles payment fields exist for social earners
alter table profiles add column if not exists payment_method text not null default '';
alter table profiles add column if not exists payment_details text not null default '';
alter table profiles add column if not exists payment_phone text not null default '';
alter table profiles add column if not exists payment_name text not null default '';
alter table profiles add column if not exists social_monetized boolean not null default false;
alter table profiles add column if not exists social_followers int not null default 0;
alter table profiles add column if not exists social_auto_batch_opt_in boolean not null default true;

-- Hashtag follows (open feed: users follow #topics)
create table if not exists social_hashtags (
  tag text primary key, -- lowercase without #
  post_count int not null default 0,
  follower_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists social_hashtag_follows (
  user_id text not null,
  tag text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, tag)
);
create index if not exists social_hashtag_follows_tag_idx on social_hashtag_follows (tag);

-- Engagement milestone credits (idempotent per post per unit index)
create table if not exists social_engagement_credits (
  post_id text not null,
  unit_index int not null, -- 1 = first 5000, 2 = second 5000, ...
  author_id text not null,
  amount_cents int not null default 0,
  created_at timestamptz not null default now(),
  primary key (post_id, unit_index)
);

-- Expand earnings kinds for engagement units
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'earnings'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table earnings drop constraint if exists %I', r.conname);
  end loop;
exception when undefined_table then null;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'welcome_bonus', 'invite_bonus', 'deposit_credit',
  'social_view', 'social_like', 'social_comment', 'social_share',
  'social_engagement_unit'
));

-- Quote background presets (admin can ignore; UI uses keys)
create table if not exists social_quote_backgrounds (
  key text primary key,
  label text not null,
  css text not null, -- CSS background value
  fg text not null default '#ffffff',
  sort_order int not null default 100,
  enabled boolean not null default true
);

insert into social_quote_backgrounds (key, label, css, fg, sort_order) values
  ('blue', 'Ocean blue', 'linear-gradient(135deg,#1b74e4,#2d88ff)', '#ffffff', 10),
  ('purple', 'Purple dusk', 'linear-gradient(135deg,#6a11cb,#2575fc)', '#ffffff', 20),
  ('sunset', 'Sunset', 'linear-gradient(135deg,#f12711,#f5af19)', '#ffffff', 30),
  ('forest', 'Forest', 'linear-gradient(135deg,#0f9b0f,#000000)', '#ffffff', 40),
  ('rose', 'Rose', 'linear-gradient(135deg,#c33764,#1d2671)', '#ffffff', 50),
  ('midnight', 'Midnight', 'linear-gradient(135deg,#232526,#414345)', '#ffffff', 60),
  ('gold', 'Gold', 'linear-gradient(135deg,#f7971e,#ffd200)', '#1a1a1a', 70),
  ('mint', 'Mint', 'linear-gradient(135deg,#11998e,#38ef7d)', '#ffffff', 80),
  ('coral', 'Coral', 'linear-gradient(135deg,#ff6a00,#ee0979)', '#ffffff', 90),
  ('slate', 'Slate', 'linear-gradient(135deg,#3a3a3a,#1c1c1c)', '#ffffff', 100)
on conflict (key) do nothing;

-- Auto-batch run log
create table if not exists social_auto_batch_runs (
  id text primary key default gen_random_uuid()::text,
  ran_at timestamptz not null default now(),
  period text not null default '',
  users_paid int not null default 0,
  total_cents int not null default 0,
  detail text not null default '',
  status text not null default 'ok'
);

-- Feature terms
insert into feature_terms (feature_key, title, summary, body_md) values (
  'community_monetize',
  'Community monetization',
  'Grow followers, unlock monetization, earn from engagement. Payouts can run automatically each month when you meet the minimum.',
  E'## Community earnings\n\n1. **Followers** — Reach the admin threshold (default **1000 followers**) to unlock monetized status.\n2. **Engagement** — Monetized posts earn when interactions reach each unit of engagement (default **every 5000** likes+comments+shares+views, rate set by admin).\n3. **Per-action rates** — Views, likes, comments, and shares may also pay at admin rates.\n4. **Payment methods** — Set M-Pesa / bank details in your **Creator dashboard** (`/community/dashboard`).\n5. **Withdrawals** — Self-withdrawal is off by default. When auto-batch is enabled, the system transfers earnings monthly to users who meet the minimum and have payment details on file.\n6. **Quotes** — Short posts can use colored backgrounds; long posts stay plain.\n7. **Follows** — Follow people and hashtags (`#topic`) in the open feed. Friends can encourage each other to follow back.\n\nRespect community rules: no spam, scams, or prohibited content.'
) on conflict (feature_key) do update set title = excluded.title, summary = excluded.summary, body_md = excluded.body_md, updated_at = now();

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href)
values ('community', 'Community', 'Open feed, quotes, follows, monetization', true, false, true, true, true, 22, 'users', '/community')
on conflict (key) do update set footer_show = true, href = '/community', updated_at = now();
