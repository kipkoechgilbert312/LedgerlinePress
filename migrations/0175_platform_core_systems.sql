-- Platform core: service registry, homepage modules, earnings programmes, wallet ledger
-- Safe / idempotent

create table if not exists platform_services (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  category text not null default 'general',
  icon text not null default '',
  href text not null default '/',
  enabled boolean not null default true,
  registration_required boolean not null default false,
  verification_required boolean not null default false,
  earnings_enabled boolean not null default false,
  ads_enabled boolean not null default true,
  homepage_priority int not null default 100,
  seo_title text not null default '',
  seo_description text not null default '',
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);

create table if not exists homepage_modules (
  id text primary key,
  module_key text not null unique,
  title text not null,
  enabled boolean not null default true,
  sort_order int not null default 100,
  item_limit int not null default 6,
  desktop_visible boolean not null default true,
  mobile_visible boolean not null default true,
  config_json text not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists earnings_programmes (
  id text primary key,
  code text not null unique,
  name text not null,
  description text not null default '',
  eligible_roles text not null default 'reader',
  eligible_services text not null default '',
  reward_cents int not null default 0,
  reward_percent numeric(8,4) not null default 0,
  min_threshold_cents int not null default 0,
  daily_limit_cents int not null default 0,
  monthly_limit_cents int not null default 0,
  requires_approval boolean not null default true,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  rules_md text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists platform_wallet_ledger (
  id text primary key,
  user_id text not null,
  programme_id text not null default '',
  service_slug text not null default '',
  kind text not null,
  status text not null default 'pending',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  reference text not null default '',
  meta text not null default '',
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by text not null default ''
);
create index if not exists platform_wallet_ledger_user_idx on platform_wallet_ledger (user_id, created_at desc);

create table if not exists platform_wallet_balances (
  user_id text primary key,
  pending_cents int not null default 0,
  available_cents int not null default 0,
  paid_cents int not null default 0,
  currency text not null default 'KES',
  updated_at timestamptz not null default now()
);

-- Seed real editable services
insert into platform_services (id, slug, name, description, category, href, enabled, earnings_enabled, homepage_priority, sort_order, seo_title, seo_description)
values
  ('svc_news', 'news', 'Newsroom', 'Politics, business, sports and community reporting from LedgerlinePress.', 'editorial', '/', true, true, 10, 10, 'LedgerlinePress News', 'Trusted news from LedgerlinePress'),
  ('svc_career', 'careerbridge', 'CareerBridge', 'Jobs, employer tools and CV services for Kenya and beyond.', 'employment', '/careers', true, true, 20, 20, 'CareerBridge Jobs', 'Find jobs and hire on CareerBridge'),
  ('svc_soko', 'sokohub', 'SokoHub', 'Buy and sell with classified listings and local marketplace tools.', 'marketplace', '/classifieds', true, true, 30, 30, 'SokoHub Marketplace', 'Classifieds and local marketplace'),
  ('svc_openfeed', 'open-feed', 'Open Feed', 'Community publishing, follows and creator tools.', 'community', '/open-feed', true, true, 15, 15, 'Open Feed', 'Share updates with the LedgerlinePress community'),
  ('svc_events', 'eventshub', 'EventsHub', 'Discover and promote events and activities.', 'events', '/events', true, false, 40, 40, 'EventsHub', 'Events and activities'),
  ('svc_study', 'studyhub', 'StudyHub', 'Courses, learning paths and certificates.', 'education', '/courses', true, true, 50, 50, 'StudyHub', 'Learn with LedgerlinePress courses'),
  ('svc_skill', 'skillmarket', 'SkillMarket', 'Hire professionals and offer skilled services.', 'services', '/directory', true, true, 55, 55, 'SkillMarket', 'Professional skills marketplace'),
  ('svc_hope', 'hope-stories', 'Hope Stories', 'Inspirational community stories.', 'community', '/hope', true, true, 60, 60, 'Hope Stories', 'Stories of hope and progress'),
  ('svc_heart', 'heartbridge', 'HeartBridge', 'Relationship and social connection services.', 'community', '/heartbridge', true, false, 65, 65, 'HeartBridge', 'Meaningful connections'),
  ('svc_biz', 'bizconnect', 'BizConnect', 'Business directory and networking.', 'business', '/directory', true, true, 70, 70, 'BizConnect', 'Business directory'),
  ('svc_polls', 'elections-polls', 'Elections & Polls', 'Public participation and transparent voting.', 'civic', '/polls', true, false, 25, 25, 'Polls', 'Public polls and elections'),
  ('svc_ads', 'advertise', 'Advertise', 'Campaigns and placements across LedgerlinePress.', 'commercial', '/advertise', true, false, 80, 80, 'Advertise', 'Advertise with LedgerlinePress')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  href = excluded.href,
  updated_at = now();

-- Seed homepage modules (editable titles/order/limits)
insert into homepage_modules (id, module_key, title, enabled, sort_order, item_limit)
values
  ('hm_breaking', 'breaking', 'Breaking', true, 5, 5),
  ('hm_hero', 'hero', 'Top stories', true, 10, 5),
  ('hm_latest', 'latest', 'Latest news', true, 20, 8),
  ('hm_politics', 'politics', 'Politics', true, 30, 6),
  ('hm_business', 'business', 'Business', true, 40, 6),
  ('hm_sports', 'sports', 'Sports', true, 50, 6),
  ('hm_career', 'careerbridge', 'CareerBridge jobs', true, 60, 4),
  ('hm_openfeed', 'open-feed', 'From Open Feed', true, 70, 4),
  ('hm_services', 'services', 'Platform services', true, 80, 12),
  ('hm_polls', 'polls', 'Polls', true, 90, 2)
on conflict (module_key) do update set title = excluded.title, updated_at = now();

-- Seed real earnings programmes (editable; require eligibility — not automatic)
insert into earnings_programmes (id, code, name, description, eligible_roles, eligible_services, reward_cents, min_threshold_cents, daily_limit_cents, monthly_limit_cents, requires_approval, active, rules_md)
values
  ('ep_read', 'reader_qualified_view', 'Qualified article engagement',
   'Reward for verified engaged reading that meets dwell-time and anti-fraud rules.',
   'reader,author', 'news', 50, 100000, 500, 5000, true, true,
   'Eligible after sign-in, country set where required, and qualifying dwell time. VPN/abuse patterns are excluded. Not paid for page opens alone.'),
  ('ep_share', 'reader_qualified_share', 'Qualified share',
   'Reward when a shared link results in verified new engagement under programme rules.',
   'reader,author,open_feed', 'news,open-feed', 100, 100000, 1000, 8000, true, true,
   'Self-shares and duplicate traffic do not qualify.'),
  ('ep_of_like', 'open_feed_creator_like', 'Open Feed creator engagement (like)',
   'Creator credit when an eligible user likes a monetised creator post.',
   'open_feed', 'open-feed', 10, 100000, 2000, 20000, true, true,
   'Requires monetisation approval and active programme. Fraudulent reaction farming is reversed.'),
  ('ep_author', 'author_published_article', 'Published article contribution',
   'Editorial contribution reward after publication approval.',
   'author,reporter', 'news', 5000, 100000, 0, 50000, true, true,
   'Only published, non-duplicate original work. Amounts may vary by assignment.'),
  ('ep_job_ref', 'careerbridge_referral', 'CareerBridge referral',
   'Referral credit when a referred employer completes an eligible paid promotion.',
   'reader,employer,seeker', 'careerbridge', 0, 100000, 0, 100000, true, true,
   'Percent or fixed amount set by admin campaigns. Fake referrals are void.')
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  rules_md = excluded.rules_md,
  updated_at = now();
