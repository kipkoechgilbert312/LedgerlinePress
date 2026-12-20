-- ============================================================
-- 0065 Provider Spaces + room/prediction comments toggles
-- ============================================================

-- Service category hierarchy
create table if not exists space_categories (
  id text primary key default gen_random_uuid()::text,
  parent_id text not null default '',
  name text not null,
  slug text not null unique,
  description text not null default '',
  icon text not null default '',
  sort_order int not null default 100,
  enabled boolean not null default true,
  service_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists space_categories_parent_idx on space_categories (parent_id, sort_order);

insert into space_categories (id, parent_id, name, slug, description, sort_order) values
  ('sc_tech', '', 'Technology', 'technology', 'IT support, software, web development', 10),
  ('sc_home', '', 'Home services', 'home-services', 'Cleaning, repairs, moving', 20),
  ('sc_transport', '', 'Transport', 'transport', 'Taxi, logistics, delivery', 30),
  ('sc_education', '', 'Education', 'education', 'Tutoring, courses, coaching', 40),
  ('sc_health', '', 'Health', 'health', 'Wellness, fitness, clinics', 50),
  ('sc_professional', '', 'Professional services', 'professional', 'Legal, accounting, design', 60),
  ('sc_events', '', 'Events & entertainment', 'events-entertainment', 'Photography, DJs, venues', 70),
  ('sc_retail', '', 'Retail & trade', 'retail-trade', 'Shops, wholesale, crafts', 80),
  ('sc_tech_it', 'sc_tech', 'IT Support', 'it-support', 'Troubleshooting, network, install', 11),
  ('sc_tech_web', 'sc_tech', 'Web Development', 'web-development', 'Websites, e-commerce, apps', 12),
  ('sc_home_clean', 'sc_home', 'Cleaning', 'cleaning', 'Home and office cleaning', 21),
  ('sc_home_repair', 'sc_home', 'Repairs', 'repairs', 'Plumbing, electrical, general', 22),
  ('sc_edu_tutor', 'sc_education', 'Tutoring', 'tutoring', 'Subject tutoring and exam prep', 41),
  ('sc_health_fit', 'sc_health', 'Fitness', 'fitness', 'Personal training and gyms', 51)
on conflict (slug) do nothing;

create table if not exists provider_spaces (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  request_id text not null default '',
  slug text not null unique,
  display_name text not null,
  tagline text not null default '',
  about_md text not null default '',
  logo_url text not null default '',
  cover_url text not null default '',
  category_id text not null default '',
  city text not null default '',
  country text not null default 'KE',
  phone text not null default '',
  email text not null default '',
  website text not null default '',
  social_json text not null default '{}',
  status text not null default 'pending',
  plan_key text not null default 'basic',
  features_json text not null default '{}',
  can_earn boolean not null default false,
  videos_enabled boolean not null default false,
  stats_enabled boolean not null default true,
  editors_enabled boolean not null default false,
  expires_at timestamptz,
  terms_accepted_at timestamptz,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists provider_spaces_user_idx on provider_spaces (user_id);
create index if not exists provider_spaces_status_idx on provider_spaces (status, expires_at);

create table if not exists provider_services (
  id text primary key default gen_random_uuid()::text,
  space_id text not null,
  user_id text not null,
  category_id text not null default '',
  title text not null,
  slug text not null,
  summary text not null default '',
  body_md text not null default '',
  price_cents int not null default 0,
  price_label text not null default '',
  currency text not null default 'KES',
  location text not null default '',
  availability text not null default 'available',
  status text not null default 'draft',
  featured boolean not null default false,
  tags text not null default '',
  external_links_json text not null default '[]',
  cover_url text not null default '',
  views int not null default 0,
  clicks int not null default 0,
  enquiries int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (space_id, slug)
);
create index if not exists provider_services_space_idx on provider_services (space_id, status);
create index if not exists provider_services_live_idx on provider_services (status, published_at desc) where status = 'live';

create table if not exists provider_media (
  id text primary key default gen_random_uuid()::text,
  space_id text not null,
  service_id text not null default '',
  kind text not null default 'image',
  url text not null,
  thumb_url text not null default '',
  caption text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists space_plans (
  key text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 365,
  max_services int not null default 20,
  features_json text not null default '{}',
  enabled boolean not null default true,
  sort_order int not null default 100
);

insert into space_plans (key, name, description, price_cents, duration_days, max_services, features_json, sort_order) values
  ('basic', 'Basic Space', 'Dashboard, up to 20 services, images, basic stats', 250000, 365, 20,
   '{"videos":false,"stats":true,"editors":false,"earn":false}', 10),
  ('pro', 'Pro Space', 'Up to 100 services, videos, full stats, social links', 750000, 365, 100,
   '{"videos":true,"stats":true,"editors":false,"earn":true}', 20),
  ('enterprise', 'Enterprise', 'Unlimited services, editors, earn enabled', 2000000, 365, 0,
   '{"videos":true,"stats":true,"editors":true,"earn":true}', 30)
on conflict (key) do nothing;

alter table space_requests add column if not exists plan_key text not null default 'basic';
alter table space_requests add column if not exists category_id text not null default '';
alter table space_requests add column if not exists category_name text not null default '';
alter table space_requests add column if not exists amount_cents int not null default 0;
alter table space_requests add column if not exists payment_method text not null default '';
alter table space_requests add column if not exists payment_ref text not null default '';
alter table space_requests add column if not exists checkout_request_id text not null default '';
alter table space_requests add column if not exists space_id text not null default '';
alter table space_requests add column if not exists provisioned_at timestamptz;
alter table space_requests add column if not exists login_email text not null default '';
alter table space_requests add column if not exists temp_password_sent boolean not null default false;

create table if not exists space_feature_flags (
  id text primary key default gen_random_uuid()::text,
  space_id text not null default '',
  feature_key text not null,
  enabled boolean not null default false,
  config_json text not null default '{}',
  updated_at timestamptz not null default now(),
  unique (space_id, feature_key)
);

create table if not exists space_terms_acceptances (
  id text primary key default gen_random_uuid()::text,
  space_id text not null,
  user_id text not null,
  terms_version text not null default '1',
  accepted_at timestamptz not null default now()
);

create table if not exists provider_service_events (
  id text primary key default gen_random_uuid()::text,
  service_id text not null,
  space_id text not null,
  event_type text not null,
  visitor_hash text not null default '',
  referrer text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists provider_service_events_svc_idx on provider_service_events (service_id, event_type, created_at desc);

create table if not exists space_editors (
  id text primary key default gen_random_uuid()::text,
  space_id text not null,
  user_id text not null,
  role text not null default 'editor',
  invited_by text not null default '',
  created_at timestamptz not null default now(),
  unique (space_id, user_id)
);

insert into feature_stk_enabled (feature_key, enabled, min_cents, label) values
  ('spaces', true, 100, 'Provider space subscription')
on conflict (feature_key) do update set enabled = true, label = excluded.label;

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, payment_required, price_cents, price_label)
values (
  'spaces', 'Service Spaces',
  'Request a paid provider space with dashboard to publish services',
  true, false, true, true, true, 45, 'building', '/spaces', true, 250000, 'From KES 2,500/year'
) on conflict (key) do update set label = excluded.label, href = excluded.href, updated_at = now();

insert into feature_terms (feature_key, title, summary, body_md) values (
  'spaces',
  'Service Spaces',
  'Get your own dashboard to publish services and reach visitors searching our catalogue.',
  E'## Provider Space terms\n\n1. Accurate listings only.\n2. No illegal, scam, or hate content.\n3. Upload media you have rights to.\n4. Provide working contact details.\n5. Spaces expire at end of paid period unless renewed.\n6. We may suspend listings that violate terms.\n7. Earnings (if enabled) follow platform payout rules.'
) on conflict (feature_key) do update set title = excluded.title, summary = excluded.summary, body_md = excluded.body_md, updated_at = now();

-- Ensure reader-earn how-it-works entry exists
insert into feature_terms (feature_key, title, summary, body_md) values (
  'reader_earn',
  'Earn by reading',
  'Readers can earn from reading articles, sharing, liking, and reacting — rates set by admin.',
  E'## Earn as a reader\n\n- Admin enables read / share / like / react rewards and sets rates.\n- One reward per user per article per action.\n- You cannot earn on your own articles.\n- New accounts may need verification (deposit or admin approval).\n- Withdraw when you reach the minimum (e.g. M-Pesa).\n- Invite friends for bonuses when enabled.\n\nOpen **/earn** after you sign in.'
) on conflict (feature_key) do update set title = excluded.title, summary = excluded.summary, body_md = excluded.body_md, updated_at = now();

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href)
values ('reader_earn', 'Earn', 'Earn by reading, sharing, and liking', true, false, true, true, false, 25, 'coins', '/earn')
on conflict (key) do update set footer_show = true, href = '/earn', updated_at = now();

-- Football room + predictions: comments on/off
alter table rooms add column if not exists comments_enabled boolean not null default true;
alter table rooms add column if not exists comments_note text not null default '';

alter table football_predictions add column if not exists comments_enabled boolean not null default true;

-- Global toggles in site_settings
alter table site_settings add column if not exists football_room_comments_enabled boolean not null default true;
alter table site_settings add column if not exists predictions_comments_enabled boolean not null default true;

-- Footer nav: ensure how-it-works hub + key features
insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
  ('ft_how', 'How it works', '/how-it-works', 'footer', '', true, 5),
  ('ft_earn', 'Earn', '/earn', 'footer', 'reader_earn', true, 15),
  ('ft_spaces', 'Service spaces', '/spaces', 'footer', 'spaces', true, 45),
  ('ft_terms', 'Terms', '/terms', 'footer', '', true, 200),
  ('ft_privacy', 'Privacy', '/privacy', 'footer', '', true, 201)
on conflict (id) do nothing;

insert into homepage_widgets (slot_key, title, enabled, config_json, sort_order) values
  ('spaces_strip', 'Featured services', true, '{"limit":8,"mode":"featured"}', 55)
on conflict (slot_key) do nothing;
