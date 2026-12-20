-- Full front-page round-robin + per-page monetization (admin managed)

-- Lane weights for fair interleave (editorial, ads, sponsored, premium, services, posts…)
create table if not exists home_lane_weights (
  lane text primary key,
  weight int not null default 1 check (weight >= 0 and weight <= 100),
  active boolean not null default true,
  label text not null default '',
  updated_at timestamptz not null default now()
);

insert into home_lane_weights (lane, weight, active, label) values
  ('editorial', 5, true, 'Editorial posts'),
  ('premium', 2, true, 'Premium content'),
  ('sponsored', 2, true, 'Sponsored posts'),
  ('promoted', 2, true, 'Promoted'),
  ('service', 2, true, 'Product hubs / services'),
  ('reporter', 1, true, 'Community reporter updates'),
  ('hope', 1, true, 'Hope stories'),
  ('heartbridge', 1, true, 'HeartBridge'),
  ('job', 1, true, 'CareerBridge jobs'),
  ('classified', 1, true, 'SokoHub'),
  ('course', 1, true, 'StudyHub'),
  ('event', 1, true, 'EventsHub'),
  ('directory', 1, true, 'BizConnect'),
  ('poll', 1, true, 'Polls & elections'),
  ('ad', 2, true, 'Network / house ads'),
  ('open_feed', 1, true, 'Open Feed'),
  ('savings', 1, true, 'Money Lockers')
on conflict (lane) do nothing;

-- Global rotation settings
create table if not exists home_rotation_settings (
  id int primary key default 1 check (id = 1),
  bucket_minutes int not null default 12,
  max_feed_items int not null default 40,
  max_service_chips int not null default 12,
  never_two_ads_adjacent boolean not null default true,
  include_posts boolean not null default true,
  include_ads boolean not null default true,
  include_sponsored boolean not null default true,
  include_premium boolean not null default true,
  include_services boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into home_rotation_settings (id) values (1) on conflict (id) do nothing;

-- Per-page ad enable/disable (every surface monetizable)
create table if not exists page_ad_policy (
  page_key text primary key,
  ads_enabled boolean not null default true,
  label text not null default '',
  updated_at timestamptz not null default now()
);

insert into page_ad_policy (page_key, ads_enabled, label) values
  ('home', true, 'Home'),
  ('story', true, 'Article / story'),
  ('section', true, 'Section listing'),
  ('category', true, 'Category'),
  ('jobs', true, 'CareerBridge'),
  ('classifieds', true, 'SokoHub'),
  ('courses', true, 'StudyHub'),
  ('events', true, 'EventsHub'),
  ('services', true, 'SkillMarket'),
  ('directory', true, 'BizConnect'),
  ('hope', true, 'Hope'),
  ('heartbridge', true, 'HeartBridge'),
  ('reporters', true, 'Community Reporters'),
  ('open-feed', true, 'Open Feed'),
  ('savings', true, 'Money Lockers'),
  ('premium', true, 'Premium'),
  ('advertise', true, 'Advertise'),
  ('polls', true, 'Polls'),
  ('tools', true, 'Kenya Tools'),
  ('community', true, 'Community'),
  ('rail', true, 'Sidebar rail'),
  ('footer', true, 'Footer'),
  ('author-dashboard', true, 'Author dashboard'),
  ('employer-dashboard', true, 'Employer dashboard'),
  ('seeker-dashboard', true, 'Seeker dashboard')
on conflict (page_key) do nothing;

-- Home service rail (if 0158 not applied)
create table if not exists home_service_rail (
  id text primary key,
  label text not null,
  href text not null,
  lane text not null default 'service',
  weight int not null default 1,
  active boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
