-- ============================================================
-- 0052 Revenue features expansion
-- Classifieds, courses, directory, newsletter, lead-gen,
-- events tickets, space requests, feature registry, nav links,
-- feature terms, payment-per-service, tagging, author verify boost
-- ============================================================

-- Feature registry: enable/disable, premium, sort, payment required
create table if not exists feature_registry (
  key text primary key,
  label text not null,
  description text not null default '',
  enabled boolean not null default true,
  premium boolean not null default false,
  nav_show boolean not null default true,
  footer_show boolean not null default false,
  homepage_show boolean not null default true,
  sort_order int not null default 100,
  icon text not null default '',
  href text not null default '',
  how_it_works_slug text not null default '',
  payment_required boolean not null default false,
  price_cents int not null default 0,
  price_label text not null default '',
  updated_at timestamptz not null default now()
);

-- Admin-reorderable nav links (separate from categories)
create table if not exists site_nav_links (
  id text primary key default gen_random_uuid()::text,
  label text not null,
  href text not null,
  location text not null default 'top', -- top | footer | both
  feature_key text not null default '',
  enabled boolean not null default true,
  sort_order int not null default 100,
  open_new_tab boolean not null default false,
  created_at timestamptz not null default now()
);

-- Editable "how it works" / terms per feature
create table if not exists feature_terms (
  feature_key text primary key,
  title text not null default '',
  summary text not null default '',
  body_md text not null default '',
  updated_at timestamptz not null default now()
);

-- Payment methods available per service/feature
create table if not exists feature_payment_methods (
  id text primary key default gen_random_uuid()::text,
  feature_key text not null,
  method_code text not null, -- mpesa, paypal, stripe, paystack, flutterwave, bank, usdt, etc.
  enabled boolean not null default true,
  unique (feature_key, method_code)
);

-- Extra payment gateway configs admin can add
create table if not exists payment_integrations (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  name text not null,
  enabled boolean not null default false,
  is_inbound boolean not null default true,
  is_outbound boolean not null default false,
  config_json text not null default '{}',
  instructions text not null default '',
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

-- Classifieds / marketplace
create table if not exists classified_categories (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  icon text not null default '',
  sort_order int not null default 100,
  enabled boolean not null default true
);

create table if not exists classified_listings (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  category_id text not null default '',
  title text not null,
  slug text not null unique,
  body_md text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  city text not null default '',
  location text not null default '',
  phone text not null default '',
  image_urls text not null default '[]', -- JSON array
  status text not null default 'pending', -- pending | live | sold | expired | rejected
  featured boolean not null default false,
  featured_until timestamptz,
  bumped_at timestamptz,
  views int not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists classified_listings_status_idx on classified_listings (status, created_at desc);
create index if not exists classified_listings_cat_idx on classified_listings (category_id, status);

-- Courses / micro-learning
create table if not exists courses (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body_md text not null default '',
  cover_url text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  category text not null default '',
  tags text not null default '',
  published boolean not null default false,
  featured boolean not null default false,
  enrollment_count int not null default 0,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists course_enrollments (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  user_id text not null,
  paid_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  unique (course_id, user_id)
);

-- Business directory / verified businesses
create table if not exists directory_listings (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  name text not null,
  slug text not null unique,
  category text not null default '',
  summary text not null default '',
  body_md text not null default '',
  phone text not null default '',
  email text not null default '',
  website text not null default '',
  city text not null default '',
  address text not null default '',
  logo_url text not null default '',
  verified boolean not null default false,
  featured boolean not null default false,
  featured_until timestamptz,
  status text not null default 'pending',
  annual_fee_cents int not null default 0,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Premium newsletter / digests
create table if not exists newsletter_plans (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price_cents int not null default 0,
  period_days int not null default 30,
  currency text not null default 'KES',
  enabled boolean not null default true,
  sort_order int not null default 100
);

create table if not exists newsletter_subscriptions (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  plan_id text not null,
  status text not null default 'active', -- active | cancelled | expired
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  payment_method text not null default '',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists newsletter_issues (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  slug text not null unique,
  body_md text not null default '',
  is_premium boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- Lead-gen forms / widgets
create table if not exists lead_forms (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  category_tags text not null default '', -- comma tags for contextual match
  headline text not null default '',
  body_md text not null default '',
  fields_json text not null default '["name","phone","email"]',
  cta_label text not null default 'Submit',
  success_message text not null default 'Thank you. We will contact you soon.',
  partner_name text not null default '',
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists lead_submissions (
  id text primary key default gen_random_uuid()::text,
  form_id text not null,
  user_id text not null default '',
  data_json text not null default '{}',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- Events: extend with ticketing if events table exists; standalone tickets
create table if not exists event_tickets (
  id text primary key default gen_random_uuid()::text,
  event_id text not null,
  name text not null default 'General',
  price_cents int not null default 0,
  currency text not null default 'KES',
  quantity int not null default 0,
  sold int not null default 0,
  enabled boolean not null default true
);

create table if not exists event_ticket_orders (
  id text primary key default gen_random_uuid()::text,
  ticket_id text not null,
  event_id text not null,
  user_id text not null,
  qty int not null default 1,
  total_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Space requests (third parties request managed space on the site)
create table if not exists space_requests (
  id text primary key default gen_random_uuid()::text,
  user_id text not null default '',
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null default '',
  business_name text not null default '',
  service_description text not null default '',
  desired_features text not null default '', -- JSON or comma list
  budget_note text not null default '',
  status text not null default 'pending', -- pending | reviewing | approved | rejected
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Author verification optional boost (NOT required; careful wording for SEO)
create table if not exists author_verify_boosts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null default 0,
  currency text not null default 'KES',
  reason text not null default '',
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending', -- pending | paid | applied | refunded
  created_at timestamptz not null default now()
);

-- Social feed tags (@mentions)
create table if not exists social_post_tags (
  id text primary key default gen_random_uuid()::text,
  post_id text not null,
  tagged_user_id text not null,
  tagged_by_user_id text not null,
  created_at timestamptz not null default now(),
  unique (post_id, tagged_user_id)
);
create index if not exists social_post_tags_user_idx on social_post_tags (tagged_user_id, created_at desc);

-- Homepage widget slots (auto-rotating content)
create table if not exists homepage_widgets (
  id text primary key default gen_random_uuid()::text,
  slot_key text not null unique, -- hero_services | classifieds_strip | courses_strip | directory_strip | newsletter_cta | leads_strip | etc.
  title text not null default '',
  enabled boolean not null default true,
  config_json text not null default '{}',
  sort_order int not null default 100,
  updated_at timestamptz not null default now()
);

-- Contextual end-of-article recommendations config
create table if not exists content_recommendation_rules (
  id text primary key default gen_random_uuid()::text,
  match_tags text not null default '', -- comma tags or categories
  feature_key text not null default '', -- courses | classifieds | directory | newsletter | leads | jobs
  title text not null default 'You might also like',
  max_items int not null default 3,
  enabled boolean not null default true,
  sort_order int not null default 100
);

-- SMS / WhatsApp alert subscriptions (placeholder for provider integration)
create table if not exists alert_subscriptions (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  channel text not null default 'whatsapp', -- whatsapp | sms
  phone text not null default '',
  topics text not null default '', -- JSON array of topic keys
  plan text not null default 'free',
  status text not null default 'active',
  paid_until timestamptz,
  created_at timestamptz not null default now()
);

-- Tip jar for authors
create table if not exists author_tips (
  id text primary key default gen_random_uuid()::text,
  from_user_id text not null default '',
  to_user_id text not null,
  story_id text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  message text not null default '',
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'pending',
  platform_fee_cents int not null default 0,
  created_at timestamptz not null default now()
);

-- Seed feature registry
insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug, payment_required, price_cents, price_label) values
  ('classifieds', 'Classifieds', 'Buy and sell locally. Free basic listings; boost for more visibility.', true, false, true, true, true, 10, '🏷️', '/classifieds', 'classifieds', false, 0, ''),
  ('courses', 'Courses', 'Short practical courses. Enroll with M-Pesa or card.', true, true, true, true, true, 20, '📚', '/courses', 'courses', true, 0, 'From KSh 199'),
  ('directory', 'Directory', 'Verified local businesses. Annual listing and featured spots.', true, true, true, true, true, 30, '🏪', '/directory', 'directory', true, 0, ''),
  ('newsletter', 'Newsletter', 'Free tips plus optional paid digests.', true, true, true, true, true, 40, '✉️', '/newsletter', 'newsletter', false, 0, ''),
  ('leads', 'Get quotes', 'Request quotes from partners (finance, education, real estate).', true, false, false, true, true, 50, '📋', '/leads', 'leads', false, 0, ''),
  ('events', 'Events', 'Discover events and buy tickets.', true, false, true, true, true, 60, '🎟️', '/events', 'events', false, 0, ''),
  ('jobs', 'Jobs', 'Find work or hire talent.', true, false, true, true, true, 70, '💼', '/jobs', 'jobs', false, 0, ''),
  ('community', 'Community', 'Open feed, friends, and rooms.', true, false, true, true, true, 80, '💬', '/community', 'community', false, 0, ''),
  ('alerts', 'Alerts', 'WhatsApp or SMS news and job alerts.', true, true, false, true, false, 90, '🔔', '/alerts', 'alerts', true, 0, ''),
  ('space', 'Request a space', 'Ask us to host or manage your service on Ledgerline.', true, false, false, true, true, 100, '🤝', '/space-request', 'space', false, 0, ''),
  ('tips', 'Tip authors', 'Support writers you enjoy with a tip.', true, false, false, true, false, 110, '☕', '/tips', 'tips', false, 0, ''),
  ('earn', 'Earn', 'Read, share, and earn. Withdraw via M-Pesa.', true, false, true, true, false, 120, '💰', '/earn', 'earn', false, 0, '')
on conflict (key) do nothing;

-- Seed nav links (top bar service links — separate from categories)
insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
  ('nav_classifieds', 'Classifieds', '/classifieds', 'top', 'classifieds', true, 10),
  ('nav_courses', 'Courses', '/courses', 'top', 'courses', true, 20),
  ('nav_directory', 'Directory', '/directory', 'top', 'directory', true, 30),
  ('nav_newsletter', 'Newsletter', '/newsletter', 'top', 'newsletter', true, 40),
  ('nav_events', 'Events', '/events', 'top', 'events', true, 50),
  ('nav_jobs', 'Jobs', '/jobs', 'top', 'jobs', true, 60),
  ('nav_community', 'Community', '/community', 'top', 'community', true, 70),
  ('nav_earn', 'Earn', '/earn', 'top', 'earn', true, 80),
  ('ft_classifieds', 'Classifieds', '/classifieds', 'footer', 'classifieds', true, 10),
  ('ft_courses', 'Courses', '/courses', 'footer', 'courses', true, 20),
  ('ft_directory', 'Directory', '/directory', 'footer', 'directory', true, 30),
  ('ft_newsletter', 'Newsletter', '/newsletter', 'footer', 'newsletter', true, 40),
  ('ft_leads', 'Get a quote', '/leads', 'footer', 'leads', true, 50),
  ('ft_space', 'Request a space', '/space-request', 'footer', 'space', true, 60),
  ('ft_alerts', 'SMS & WhatsApp alerts', '/alerts', 'footer', 'alerts', true, 70),
  ('ft_how', 'How it works', '/how-it-works', 'footer', '', true, 200),
  ('ft_terms', 'Terms', '/terms', 'footer', '', true, 210),
  ('ft_privacy', 'Privacy', '/privacy', 'footer', '', true, 220)
on conflict (id) do nothing;

-- Seed feature terms (editable by admin)
insert into feature_terms (feature_key, title, summary, body_md) values
  ('classifieds', 'How Classifieds work', 'Post free listings or boost for more visibility.', E'## Classifieds\n\n- **Free listings**: basic posts with photos, valid for a limited period.\n- **Featured / bump**: pay to appear at the top of search results for a set number of days.\n- **Safety**: meet in public, verify items, never send money before seeing the item.\n- Payments for boosts use the methods enabled by the site admin (M-Pesa, PayPal, etc.).\n- Listings that break the rules may be removed.'),
  ('courses', 'How Courses work', 'Enroll in short practical courses and pay online.', E'## Courses\n\n- Browse published courses on the Courses page.\n- Pay the listed price using an enabled payment method.\n- After payment you get access to the course materials.\n- Refunds follow the site refund policy in Terms.'),
  ('directory', 'How the Directory works', 'List your business and get verified.', E'## Business Directory\n\n- Submit your business for review.\n- Optional annual fee and featured placement for more visibility.\n- Verified badge is granted after admin review.\n- Fake or misleading listings will be removed.'),
  ('newsletter', 'How the Newsletter works', 'Free updates and optional paid digests.', E'## Newsletter\n\n- Free subscribers receive general tips and headlines.\n- Paid plans unlock full digests and archives.\n- Cancel anytime from your account.\n- We never sell your email.'),
  ('leads', 'How Get a Quote works', 'Submit a form and partners may contact you.', E'## Get a quote\n\n- Fill the form for the service you need.\n- Your details are shared only with relevant partners.\n- No obligation to buy.\n- You can request deletion of your lead data.'),
  ('events', 'How Events & tickets work', 'Discover events and buy tickets on site.', E'## Events\n\n- Browse free and ticketed events.\n- Ticket payments use enabled methods.\n- Organizers may offer refunds according to each event policy.'),
  ('jobs', 'How Jobs work', 'Post or apply for jobs.', E'## Jobs\n\n- Job seekers apply free unless a role is marked premium.\n- Employers may pay for featured listings and resume access.\n- Always verify employers independently.'),
  ('community', 'How Community works', 'Feed, friends, rooms, and tagging.', E'## Community\n\n- Post updates, photos, and tag friends with @handle.\n- Friend requests, inbox, and topic rooms are available when enabled.\n- Adult content is prohibited. Report abuse anytime.'),
  ('alerts', 'How Alerts work', 'Optional paid SMS or WhatsApp alerts.', E'## Alerts\n\n- Choose topics (news, jobs, etc.).\n- Free or paid plans depending on admin settings.\n- Message rates may apply from your mobile provider.'),
  ('space', 'Request a space on Ledgerline', 'Ask us to host or manage your service.', E'## Space requests\n\n- Describe the service you want hosted or promoted.\n- Our team reviews fit, pricing, and timeline.\n- Approval is not guaranteed.\n- You remain responsible for your own legal compliance.'),
  ('tips', 'How tipping works', 'Support authors with a tip.', E'## Tips\n\n- Choose an amount and payment method.\n- A platform fee may apply (shown before you pay).\n- Tips are voluntary and generally non-refundable.'),
  ('earn', 'How Earn works', 'Read, share, and withdraw earnings.', E'## Earn\n\n- Complete eligible actions (read, share, etc.) when enabled.\n- Rates and limits are set by admin.\n- Withdraw when you reach the minimum via enabled payout methods.\n- Fraudulent activity voids earnings.'),
  ('author_verify', 'Author verification (optional boost)', 'Standard review is free. An optional paid boost only prioritizes review order.', E'## Author verification\n\n- **Standard verification is free** and based on quality and profile completeness.\n- Paying a review boost is **optional**. It only moves your application earlier in the review queue; it does **not** guarantee approval and is not required to publish.\n- We review content quality the same way for free and paid applications.\n- This is not a ranking or search signal for Google; it only affects our internal review order.')
on conflict (feature_key) do nothing;

-- Seed classified categories
insert into classified_categories (id, name, slug, icon, sort_order) values
  ('cc_vehicles', 'Vehicles', 'vehicles', '🚗', 10),
  ('cc_phones', 'Phones & electronics', 'phones-electronics', '📱', 20),
  ('cc_property', 'Property', 'property', '🏠', 30),
  ('cc_jobs_gigs', 'Jobs & gigs', 'jobs-gigs', '🛠️', 40),
  ('cc_services', 'Services', 'services', '🔧', 50),
  ('cc_fashion', 'Fashion', 'fashion', '👗', 60),
  ('cc_home', 'Home & garden', 'home-garden', '🪴', 70),
  ('cc_other', 'Other', 'other', '📦', 100)
on conflict (id) do nothing;

-- Seed homepage widgets
insert into homepage_widgets (id, slot_key, title, enabled, config_json, sort_order) values
  ('hw_services', 'hero_services', 'Explore Ledgerline', true, '{"autoRotate":true,"intervalSec":8}', 10),
  ('hw_classifieds', 'classifieds_strip', 'Latest classifieds', true, '{"limit":6,"autoRotate":true}', 20),
  ('hw_courses', 'courses_strip', 'Learn something new', true, '{"limit":4,"autoRotate":true}', 30),
  ('hw_directory', 'directory_strip', 'Trusted local businesses', true, '{"limit":4,"autoRotate":true}', 40),
  ('hw_newsletter', 'newsletter_cta', 'Stay ahead', true, '{}', 50),
  ('hw_events', 'events_strip', 'Upcoming events', true, '{"limit":3,"autoRotate":true}', 60),
  ('hw_jobs', 'jobs_strip', 'Hiring now', true, '{"limit":4,"autoRotate":true}', 70),
  ('hw_space', 'space_cta', 'Grow with us', true, '{}', 80)
on conflict (id) do nothing;

-- Seed newsletter plans
insert into newsletter_plans (id, name, slug, description, price_cents, period_days, enabled, sort_order) values
  ('np_free', 'Free tips', 'free', 'Headlines and occasional tips by email.', 0, 0, true, 10),
  ('np_weekly', 'Weekly digest', 'weekly', 'Full weekly briefing and archive access.', 29900, 30, true, 20),
  ('np_monthly', 'Insider monthly', 'monthly', 'Deep dives, data notes, and early access.', 79900, 30, true, 30)
on conflict (id) do nothing;

-- Seed recommendation rules (end of article)
insert into content_recommendation_rules (id, match_tags, feature_key, title, max_items, enabled, sort_order) values
  ('rr_career', 'career,jobs,cv,employment,work', 'courses', 'Courses that may help', 3, true, 10),
  ('rr_career_jobs', 'career,jobs,cv,employment', 'jobs', 'Related opportunities', 3, true, 20),
  ('rr_money', 'money,savings,finance,budget,mpesa', 'courses', 'Money skills', 3, true, 30),
  ('rr_business', 'business,sme,startup,entrepreneur', 'directory', 'Local businesses', 3, true, 40),
  ('rr_general_news', 'news,kenya,nairobi', 'newsletter', 'Get the digest', 1, true, 50),
  ('rr_general_class', '', 'classifieds', 'Marketplace picks', 3, true, 90)
on conflict (id) do nothing;

-- Default payment methods for paid features
insert into feature_payment_methods (feature_key, method_code, enabled)
select f.key, m.code, true
from (values
  ('classifieds'),
  ('courses'),
  ('directory'),
  ('newsletter'),
  ('events'),
  ('alerts'),
  ('tips'),
  ('author_verify'),
  ('jobs')
) as f(key)
cross join (values
  ('mpesa'),
  ('paypal'),
  ('paystack'),
  ('flutterwave'),
  ('bank'),
  ('stripe')
) as m(code)
on conflict do nothing;

-- Site settings flags for new features
alter table site_settings add column if not exists features_json text not null default '{}';
alter table site_settings add column if not exists author_verify_boost_cents int not null default 50000;
alter table site_settings add column if not exists author_verify_boost_enabled boolean not null default true;
alter table site_settings add column if not exists author_verify_boost_copy text not null default 'Optional: pay a review prioritization fee to move your application earlier in the queue. Approval is never guaranteed and is based on quality. Standard free review remains available.';
alter table site_settings add column if not exists classifieds_free_days int not null default 30;
alter table site_settings add column if not exists classifieds_feature_cents int not null default 20000;
alter table site_settings add column if not exists classifieds_bump_cents int not null default 5000;
alter table site_settings add column if not exists tip_platform_fee_pct int not null default 10;
alter table site_settings add column if not exists homepage_rotate_sec int not null default 10;
