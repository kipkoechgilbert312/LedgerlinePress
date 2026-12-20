-- ============================================================
-- 0058 Account verification, onboarding intent, contact inbox,
-- offline status, SEO control center fields
-- ============================================================

-- Per-service verification requirements
create table if not exists service_verification_rules (
  feature_key text primary key,
  verification_required boolean not null default false,
  methods text not null default '["email"]', -- email | phone | admin | document
  label text not null default '',
  enabled boolean not null default true
);

insert into service_verification_rules (feature_key, verification_required, methods, label) values
  ('employer', true, '["email","admin"]', 'Employer / HR dashboard'),
  ('jobs_post', true, '["email"]', 'Post a job'),
  ('classifieds_post', false, '["email"]', 'Post classifieds'),
  ('advertise', false, '["email"]', 'Advertise'),
  ('courses_publish', true, '["email","admin"]', 'Publish courses'),
  ('predictions_publish', true, '["email","admin"]', 'Publish predictions'),
  ('staff', true, '["email","admin"]', 'Staff access'),
  ('withdraw', true, '["email","phone"]', 'Withdraw earnings'),
  ('general', true, '["email"]', 'General account')
on conflict (feature_key) do nothing;

-- User verification status
alter table profiles add column if not exists email_verified boolean not null default false;
alter table profiles add column if not exists phone_verified boolean not null default false;
alter table profiles add column if not exists admin_verified boolean not null default false;
alter table profiles add column if not exists verification_level text not null default 'none'; -- none | email | phone | admin | full
alter table profiles add column if not exists onboarding_intent text not null default '';
alter table profiles add column if not exists onboarding_done boolean not null default false;
alter table profiles add column if not exists account_type text not null default 'reader'; -- reader | employer | creator | staff_applicant

create table if not exists verification_tokens (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  channel text not null default 'email', -- email | phone
  token text not null,
  destination text not null default '',
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists verification_tokens_token_idx on verification_tokens (token);

-- Onboarding choices (admin-configurable)
create table if not exists onboarding_intents (
  id text primary key default gen_random_uuid()::text,
  key text not null unique,
  label text not null,
  description text not null default '',
  href text not null default '/',
  feature_key text not null default '',
  sort_order int not null default 100,
  enabled boolean not null default true,
  icon text not null default ''
);

insert into onboarding_intents (id, key, label, description, href, feature_key, sort_order, icon) values
  ('oi_read', 'read', 'Read news & community', 'Browse stories, feed, and rooms', '/', 'community', 10, '📰'),
  ('oi_jobs', 'find_job', 'Find a job', 'Browse employer job listings', '/jobs', 'jobs', 20, '💼'),
  ('oi_hire', 'hire', 'Hire talent (employer)', 'Post jobs — verification required', '/employer/dashboard', 'employer', 30, '🏢'),
  ('oi_sell', 'sell', 'Buy & sell', 'Classifieds marketplace', '/classifieds', 'classifieds', 40, '🏷️'),
  ('oi_learn', 'learn', 'Take a course', 'Courses and certificates', '/courses', 'courses', 50, '📚'),
  ('oi_predict', 'predict', 'Football predictions', 'Tips and premium unlocks', '/predictions', 'predictions', 60, '⚽'),
  ('oi_ads', 'advertise', 'Advertise', 'Promote a business', '/advertise', 'ads', 70, '📢'),
  ('oi_write', 'write', 'Write for Ledgerline', 'Become an author', '/become-author', 'community', 80, '✍️'),
  ('oi_career', 'career', 'Join our team', 'Apply for Careers roles', '/careers', 'career', 90, '🧑‍💼'),
  ('oi_earn', 'earn', 'Earn by reading', 'Reader rewards', '/earn', 'earn', 100, '💰')
on conflict (id) do nothing;

-- Contact / customer care inbox
create table if not exists contact_messages (
  id text primary key default gen_random_uuid()::text,
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  subject text not null default '',
  body text not null default '',
  user_id text not null default '',
  status text not null default 'new', -- new | open | replied | closed
  assigned_to text not null default '',
  admin_reply text not null default '',
  source text not null default 'contact_form',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contact_messages_status_idx on contact_messages (status, created_at desc);

-- Site online/offline for support messaging
alter table site_settings add column if not exists support_online boolean not null default true;
alter table site_settings add column if not exists support_offline_message text not null default 'We are currently offline. Leave a message and we will get back to you as soon as possible.';
alter table site_settings add column if not exists support_notify_email text not null default '';

-- SEO control center
alter table site_settings add column if not exists seo_default_title_template text not null default '{title} · {site}';
alter table site_settings add column if not exists seo_default_description text not null default '';
alter table site_settings add column if not exists seo_twitter_site text not null default '';
alter table site_settings add column if not exists seo_sitemap_ping_enabled boolean not null default true;
alter table site_settings add column if not exists seo_last_sitemap_ping_at timestamptz;
alter table site_settings add column if not exists gsc_property text not null default '';
alter table site_settings add column if not exists bing_api_key text not null default '';

create table if not exists seo_page_overrides (
  path text primary key,
  title text not null default '',
  description text not null default '',
  canonical text not null default '',
  og_image text not null default '',
  noindex boolean not null default false,
  schema_type text not null default '', -- Article | WebPage | FAQPage | Product | JobPosting
  updated_at timestamptz not null default now()
);

create table if not exists seo_crawl_issues (
  id text primary key default gen_random_uuid()::text,
  path text not null default '',
  issue_type text not null default '', -- 404 | redirect | blocked | slow
  detail text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table if not exists seo_backlink_notes (
  id text primary key default gen_random_uuid()::text,
  source_url text not null default '',
  target_url text not null default '',
  note text not null default '',
  status text not null default 'prospect', -- prospect | outreach | linked | lost
  created_at timestamptz not null default now()
);
