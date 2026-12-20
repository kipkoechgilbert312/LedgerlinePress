-- ============================================================
-- 0111 Front-page habit engines + granular staff roles
-- Admin-managed widgets, assignable permissions, auto dashboards
-- ============================================================

-- Granular permission keys (admin assigns to any user)
create table if not exists staff_permission_defs (
  key text primary key,
  label text not null,
  category text not null default 'general', -- content | payments | community | homepage | utility | games | commerce
  description text not null default ''
);

insert into staff_permission_defs (key, label, category, description) values
  ('manage_briefing', 'Daily briefing', 'homepage', 'Create and publish daily briefings'),
  ('manage_debates', 'Debates of the day', 'community', 'Moderate debates and question of the day'),
  ('manage_status_rings', 'Status rings', 'community', 'Moderate 24h status rings'),
  ('manage_contests', 'Contests & games', 'games', 'Quizzes, memes, captions, fantasy'),
  ('manage_utility_bar', 'Utility bar', 'utility', 'Fuel, weather, outages, rates'),
  ('manage_local_hubs', 'Local hubs', 'community', 'County/town hubs and groups'),
  ('manage_assignments', 'Open assignments', 'content', 'Story assignment board'),
  ('manage_factcheck', 'Fact-check & corrections', 'content', 'Civic trust features'),
  ('manage_homepage_widgets', 'Homepage layout', 'homepage', 'Order and toggle homepage widgets'),
  ('approve_payments', 'Approve payments', 'payments', 'Verify manual payment proofs'),
  ('approve_premium', 'Approve premium services', 'payments', 'Confirm premium/service unlocks'),
  ('manage_ads', 'Ads & takeovers', 'commerce', 'House ads and sponsorships'),
  ('manage_jobs', 'Jobs board', 'commerce', 'Jobs moderation'),
  ('manage_classifieds', 'Classifieds', 'commerce', 'Listings moderation'),
  ('manage_authors', 'Authors & promotion', 'content', 'Promote authors to staff roles'),
  ('manage_support', 'Support tickets', 'general', 'Customer care'),
  ('view_analytics', 'Analytics', 'general', 'Traffic and revenue stats'),
  ('manage_reports', 'Data reports', 'commerce', 'Report products'),
  ('manage_live', 'Live streams', 'community', 'Live moderation and gifts'),
  ('manage_newsletter', 'Newsletter', 'content', 'Issues and sponsorships')
on conflict (key) do nothing;

-- User ↔ permissions (many-to-many)
create table if not exists staff_user_permissions (
  user_id text not null,
  permission_key text not null references staff_permission_defs(key) on delete cascade,
  granted_by text not null default '',
  granted_at timestamptz not null default now(),
  primary key (user_id, permission_key)
);

-- Staff role templates (bundles of permissions)
create table if not exists staff_role_templates (
  id text primary key,
  name text not null unique,
  label text not null,
  description text not null default '',
  permission_keys text[] not null default '{}',
  desk_tabs text[] not null default '{}', -- UI tabs to show
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);

insert into staff_role_templates (id, name, label, description, permission_keys, desk_tabs, is_system) values
  ('tpl-editor', 'editor', 'Editor', 'Content, briefing, fact-check, assignments',
   array['manage_briefing','manage_factcheck','manage_assignments','manage_authors'],
   array['stories','briefing','assignments','factcheck','authors'], true),
  ('tpl-community', 'community_manager', 'Community manager', 'Debates, rings, hubs, contests',
   array['manage_debates','manage_status_rings','manage_local_hubs','manage_contests','manage_live'],
   array['debates','rings','hubs','contests','live'], true),
  ('tpl-payments', 'payments_officer', 'Payments officer', 'Verify payments and premium unlocks',
   array['approve_payments','approve_premium','view_analytics'],
   array['payments','premium_orders','analytics'], true),
  ('tpl-homepage', 'homepage_editor', 'Homepage editor', 'Widgets, utility bar, sponsored slots',
   array['manage_homepage_widgets','manage_utility_bar','manage_ads'],
   array['homepage','utility','ads'], true),
  ('tpl-support', 'support_agent', 'Support agent', 'Tickets and member help',
   array['manage_support'],
   array['support'], true),
  ('tpl-marketer', 'marketer', 'Marketer', 'Ads, deals, campaigns of the day',
   array['manage_ads','manage_classifieds','manage_jobs'],
   array['ads','classifieds','jobs','campaigns'], true)
on conflict (id) do nothing;

-- Staff invitations / promotions with auto dashboard
create table if not exists staff_assignments (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  email text not null default '',
  template_id text not null default '',
  custom_permissions text[] not null default '{}',
  desk_tabs text[] not null default '{}',
  title text not null default '',
  department text not null default '',
  status text not null default 'active', -- pending | active | suspended | revoked
  temp_password_hash text not null default '', -- if new account created
  invite_sent_at timestamptz,
  activated_at timestamptz,
  assigned_by text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists staff_assignments_user_idx on staff_assignments (user_id, status);

-- Homepage widget registry (admin order + enable + premium/free)
create table if not exists homepage_widgets (
  key text primary key,
  label text not null,
  description text not null default '',
  enabled boolean not null default true,
  sort_order int not null default 100,
  slot text not null default 'main', -- top | main | sidebar | bottom
  is_premium boolean not null default false, -- gated for premium readers
  is_paid_slot boolean not null default false, -- advertisers can buy
  price_cents int not null default 0,
  config jsonb not null default '{}',
  assigned_permission text not null default '', -- which staff permission manages it
  updated_at timestamptz not null default now()
);

-- Compatibility with the legacy homepage widget registry
alter table homepage_widgets
  add column if not exists key text,
  add column if not exists label text,
  add column if not exists description text not null default '',
  add column if not exists slot text not null default 'main',
  add column if not exists is_premium boolean not null default false,
  add column if not exists is_paid_slot boolean not null default false,
  add column if not exists price_cents integer not null default 0,
  add column if not exists config jsonb not null default '{}',
  add column if not exists assigned_permission text not null default '';

update homepage_widgets
set
  key = coalesce(nullif(key, ''), slot_key),
  label = coalesce(nullif(label, ''), title),
  config = case
    when config = '{}'::jsonb and config_json <> ''
      then config_json::jsonb
    else config
  end
where key is null or key = '' or label is null or label = '';

create unique index if not exists homepage_widgets_key_uidx
  on homepage_widgets (key);

insert into homepage_widgets
  (key, slot_key, label, title, description, sort_order, slot, is_premium, is_paid_slot, price_cents, assigned_permission)
values
  ('daily_briefing','daily_briefing','Daily briefing','Daily briefing','What matters today — 5 bullets',10,'top',false,false,0,'manage_briefing'),
  ('streak_bar','streak_bar','Streak / check-in','Streak / check-in','Daily visit streak rewards',15,'top',false,false,0,'manage_homepage_widgets'),
  ('utility_bar','utility_bar','Utility bar','Utility bar','Weather, fuel, rates, transport',20,'top',false,true,50000,'manage_utility_bar'),
  ('breaking_flash','breaking_flash','Breaking flash','Breaking flash','Urgent bar with optional sound',5,'top',false,false,0,'manage_homepage_widgets'),
  ('edition_switch','edition_switch','Morning/evening edition','Morning/evening edition','Homepage mode switch',8,'top',false,false,0,'manage_homepage_widgets'),
  ('status_rings','status_rings','Status rings','Status rings','24h stories on homepage',25,'main',false,false,0,'manage_status_rings'),
  ('debate_of_day','debate_of_day','Debate of the day','Debate of the day','Two-sided hot debate',30,'main',false,false,0,'manage_debates'),
  ('question_of_day','question_of_day','Question of the day','Question of the day','Vote; paid detailed results',35,'main',false,false,0,'manage_debates'),
  ('live_scores','live_scores','Live scores ticker','Live scores ticker','Match scores + prediction CTA',28,'main',false,false,0,'manage_contests'),
  ('local_trending','local_trending','Trending near you','Trending near you','County/town topics',40,'main',false,false,0,'manage_local_hubs'),
  ('continue_reading','continue_reading','Continue reading','Continue reading','Unfinished articles shelf',45,'main',false,false,0,'manage_homepage_widgets'),
  ('saved_topics','saved_topics','Saved topics ribbon','Saved topics ribbon','Personal topic chips',18,'top',false,false,0,'manage_homepage_widgets'),
  ('for_you_clock','for_you_clock','For You refresh clock','For You refresh clock','Next personal feed refresh',22,'main',false,false,0,'manage_homepage_widgets'),
  ('people_reading','people_reading','People reading now','People reading now','Live social proof counter',50,'sidebar',false,false,0,'manage_homepage_widgets'),
  ('comment_of_day','comment_of_day','Comment of the day','Comment of the day','Highlighted comment',55,'sidebar',false,false,0,'manage_debates'),
  ('author_of_day','author_of_day','Author of the day','Author of the day','Featured writer + support CTA',60,'sidebar',false,false,0,'manage_authors'),
  ('deals_near_you','deals_near_you','Deals near you','Deals near you','Paid merchant slots',65,'main',false,true,10000,'manage_ads'),
  ('hiring_today','hiring_today','Hiring today','Hiring today','Jobs from last 24h',70,'main',false,true,15000,'manage_jobs'),
  ('events_tonight','events_tonight','Events tonight','Events tonight','Near you tonight',75,'main',false,true,8000,'manage_ads'),
  ('factcheck_today','factcheck_today','Fact-check of the day','Fact-check of the day','Civic trust card',80,'sidebar',false,false,0,'manage_factcheck'),
  ('corrections_box','corrections_box','Corrections box','Corrections box','Transparency',85,'bottom',false,false,0,'manage_factcheck'),
  ('good_morning_sponsor','good_morning_sponsor','Sponsored good morning','Sponsored good morning','Dawn edition brand slot',3,'top',false,true,200000,'manage_ads'),
  ('county_spotlight','county_spotlight','County spotlight','County spotlight','Rotating county takeover',12,'top',false,true,150000,'manage_ads'),
  ('recipe_of_day','recipe_of_day','Recipe of the day','Recipe of the day','Food + affiliate ingredients',90,'main',false,false,0,'manage_homepage_widgets'),
  ('trivia_today','trivia_today','Trivia of the day','Trivia of the day','Quick game + leaderboard',95,'sidebar',false,false,0,'manage_contests'),
  ('meme_contest','meme_contest','Meme/photo contest','Meme/photo contest','Daily contest card',100,'sidebar',false,false,0,'manage_contests'),
  ('weekly_wrapped_cta','weekly_wrapped_cta','Weekly wrapped','Weekly wrapped','Personal reading stats CTA',110,'bottom',false,false,0,'manage_homepage_widgets'),
  ('referral_card','referral_card','Invite friends','Invite friends','Referral homepage card',115,'bottom',false,false,0,'manage_homepage_widgets'),
  ('tip_line','tip_line','Send news tip','Send news tip','Public tip line',120,'bottom',false,false,0,'manage_assignments')
on conflict (key) do nothing;

-- Daily briefing content
create table if not exists daily_briefings (
  id text primary key default gen_random_uuid()::text,
  briefing_date date not null unique,
  edition text not null default 'morning', -- morning | evening
  title text not null default 'What matters today',
  bullets_json text not null default '[]', -- [{text, href?, premium?}]
  full_body text not null default '', -- paid full briefing
  is_premium boolean not null default false,
  status text not null default 'draft', -- draft | published
  published_at timestamptz,
  created_by text not null default '',
  created_at timestamptz not null default now()
);

-- Streaks
create table if not exists user_streaks (
  user_id text primary key,
  current_streak int not null default 0,
  longest_streak int not null default 0,
  last_checkin date,
  total_checkins int not null default 0,
  badges_json text not null default '[]',
  updated_at timestamptz not null default now()
);

create table if not exists streak_rewards (
  id text primary key default gen_random_uuid()::text,
  days_required int not null,
  reward_type text not null default 'earn_cents', -- earn_cents | badge | premium_hours
  reward_value int not null default 0,
  label text not null default '',
  active boolean not null default true
);
insert into streak_rewards (id, days_required, reward_type, reward_value, label) values
  ('sr-3', 3, 'earn_cents', 500, '3-day starter'),
  ('sr-7', 7, 'earn_cents', 2000, 'Week warrior'),
  ('sr-30', 30, 'premium_hours', 24, 'Month legend — 1 day premium')
on conflict do nothing;

-- Debates
create table if not exists daily_debates (
  id text primary key default gen_random_uuid()::text,
  debate_date date not null,
  title text not null,
  side_a text not null default 'Yes',
  side_b text not null default 'No',
  votes_a int not null default 0,
  votes_b int not null default 0,
  status text not null default 'open',
  featured boolean not null default true,
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists debate_votes (
  debate_id text not null,
  user_id text not null,
  side text not null, -- a | b
  created_at timestamptz not null default now(),
  primary key (debate_id, user_id)
);

-- Question of the day
create table if not exists questions_of_day (
  id text primary key default gen_random_uuid()::text,
  q_date date not null unique,
  question text not null,
  options_json text not null default '[]',
  results_premium boolean not null default true,
  results_price_cents int not null default 2000,
  status text not null default 'open',
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists question_votes (
  question_id text not null,
  user_id text not null,
  option_id text not null,
  paid_results boolean not null default false,
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  primary key (question_id, user_id)
);

-- Utility bar data (admin or API fed)
create table if not exists utility_bar_snapshots (
  id text primary key default gen_random_uuid()::text,
  snapshot_at timestamptz not null default now(),
  region text not null default 'KE',
  weather_json text not null default '{}',
  fuel_json text not null default '{}', -- {petrol, diesel, by_town}
  rates_json text not null default '{}', -- USD, etc.
  transport_tip text not null default '',
  outages_json text not null default '[]',
  sponsored_by text not null default '',
  sponsor_logo text not null default ''
);

-- Local hubs
create table if not exists local_hubs (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  county text not null default '',
  town text not null default '',
  kind text not null default 'county', -- county | town | campus | profession
  description text not null default '',
  member_count int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

-- Continue reading
create table if not exists reading_progress (
  user_id text not null,
  article_id text not null,
  progress_pct int not null default 0,
  last_read_at timestamptz not null default now(),
  primary key (user_id, article_id)
);

-- Muted topics
create table if not exists muted_topics (
  user_id text not null,
  topic_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, topic_key)
);

-- Author of the day
create table if not exists author_of_day (
  id text primary key default gen_random_uuid()::text,
  feature_date date not null unique,
  author_id text not null,
  blurb text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);

-- Open assignments
create table if not exists story_assignments (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  brief text not null default '',
  deadline_at timestamptz,
  pay_cents int not null default 0,
  status text not null default 'open', -- open | claimed | submitted | accepted | closed
  claimed_by text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);

-- Fact-check of the day
create table if not exists factchecks (
  id text primary key default gen_random_uuid()::text,
  feature_date date,
  claim text not null,
  verdict text not null default 'unverified', -- true | false | mixed | unverified
  explanation text not null default '',
  sources_json text not null default '[]',
  status text not null default 'published',
  created_by text not null default '',
  created_at timestamptz not null default now()
);

-- Contests (meme, caption, etc.)
create table if not exists daily_contests (
  id text primary key default gen_random_uuid()::text,
  contest_date date not null,
  kind text not null default 'meme', -- meme | caption | trivia | fake_headline
  title text not null,
  entry_fee_cents int not null default 0,
  status text not null default 'open',
  winner_user_id text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists contest_entries (
  id text primary key default gen_random_uuid()::text,
  contest_id text not null,
  user_id text not null,
  body text not null default '',
  media_url text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- Tip line
create table if not exists news_tips (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  email text not null default '',
  body text not null,
  priority boolean not null default false,
  amount_cents int not null default 0,
  status text not null default 'new',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- Sponsored homepage slots (good morning, county, hire of day, etc.)
create table if not exists homepage_sponsored_slots (
  id text primary key default gen_random_uuid()::text,
  slot_key text not null, -- good_morning_sponsor | county_spotlight | hire_of_day | editor_pick_classified
  brand_name text not null default '',
  headline text not null default '',
  image_url text not null default '',
  cta_url text not null default '',
  region text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_by text not null default '',
  created_at timestamptz not null default now()
);

-- Reading goals / badges
create table if not exists user_badges (
  user_id text not null,
  badge_key text not null,
  label text not null default '',
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_key)
);

create table if not exists reading_goals (
  user_id text primary key,
  daily_minutes int not null default 10,
  minutes_today int not null default 0,
  goal_date date,
  updated_at timestamptz not null default now()
);

-- Wire payment methods for new monetizable widgets
insert into feature_payment_methods (feature_key, method_code, method, enabled) values
  ('question_results','mpesa','mpesa_stk',true),('question_results','wallet','wallet',true),
  ('contest_entry','mpesa','mpesa_stk',true),('contest_entry','wallet','wallet',true),
  ('news_tip_priority','mpesa','mpesa_stk',true),('news_tip_priority','wallet','wallet',true),
  ('homepage_slot','mpesa','mpesa_stk',true),('homepage_slot','paypal','paypal',true),('homepage_slot','bank','bank',true),
  ('briefing_premium','mpesa','mpesa_stk',true),('briefing_premium','wallet','wallet',true)
on conflict do nothing;

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('question_results', true, 'Question results', 100),
  ('contest_entry', true, 'Contest entry', 100),
  ('news_tip_priority', true, 'Priority news tip', 100),
  ('homepage_slot', true, 'Homepage sponsored slot', 100),
  ('briefing_premium', true, 'Full daily briefing', 100)
on conflict (feature_key) do update set enabled = true;

insert into daily_revenue_settings (feature_key, enabled, label, description, price_cents, duration_hours) values
  ('question_results', true, 'Question detailed results', 'Unlock full QOTD results', 2000, 0),
  ('contest_entry', true, 'Daily contest entry', 'Meme/caption/trivia entry fee', 1000, 24),
  ('news_tip_priority', true, 'Priority news tip', 'Faster editorial review', 5000, 0),
  ('homepage_slot', true, 'Homepage sponsored slot', 'Good morning / county / hire of day', 150000, 24),
  ('briefing_premium', true, 'Full daily briefing', 'Unlock complete briefing', 3000, 24)
on conflict (feature_key) do nothing;

-- Extend profiles for staff dashboard
alter table profiles add column if not exists desk_tabs_json text not null default '[]';
alter table profiles add column if not exists is_staff boolean not null default false;
