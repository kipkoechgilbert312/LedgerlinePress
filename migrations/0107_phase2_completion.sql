-- ============================================================
-- 0107 Phase-2 completion: checkout, leads, events, alerts send,
-- open-feed status stories, features desk, attribution, runners
-- ============================================================

-- Feature payment matrix (admin)
create table if not exists feature_payment_methods (
  feature_key text not null,
  method text not null, -- mpesa_stk | wallet | paypal | card
  enabled boolean not null default true,
  primary key (feature_key, method)
);

alter table feature_payment_methods
  add column if not exists method text;

update feature_payment_methods
set method = case
  when method_code = 'mpesa' then 'mpesa_stk'
  else method_code
end
where method is null or method = '';

create unique index if not exists feature_payment_methods_feature_method_uidx
  on feature_payment_methods (feature_key, method);

insert into feature_payment_methods (feature_key, method_code, method, enabled) values
  ('courses','mpesa','mpesa_stk',true),('courses','wallet','wallet',true),('courses','paypal','paypal',true),
  ('newsletter','mpesa','mpesa_stk',true),('newsletter','wallet','wallet',true),
  ('tips','mpesa','mpesa_stk',true),('tips','wallet','wallet',true),
  ('classified_bump','mpesa','mpesa_stk',true),('classified_bump','wallet','wallet',true),
  ('events','mpesa','mpesa_stk',true),('events','wallet','wallet',true),
  ('premium','mpesa','mpesa_stk',true),('premium','wallet','wallet',true),('premium','paypal','paypal',true),
  ('saved_search_alerts','mpesa','mpesa_stk',true),('saved_search_alerts','wallet','wallet',true)
on conflict do nothing;

-- Event ticket purchases (keep legacy event_tickets definitions intact)
create table if not exists event_ticket_orders (
  id text primary key default gen_random_uuid()::text,
  event_id text not null,
  user_id text not null,
  quantity int not null default 1,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  ticket_code text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

alter table event_ticket_orders
  add column if not exists quantity int not null default 1,
  add column if not exists amount_cents int not null default 0,
  add column if not exists status text not null default 'pending',
  add column if not exists payment_ref text not null default '',
  add column if not exists ticket_code text not null default '',
  add column if not exists paid_at timestamptz;

create index if not exists event_ticket_orders_event_idx
  on event_ticket_orders (event_id, status);

-- Newsletter plan orders
create table if not exists newsletter_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  plan_id text not null default '',
  email text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- Course enroll orders (explicit)
create table if not exists course_checkout_orders (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  user_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Article tip orders
create table if not exists article_tip_orders (
  id text primary key default gen_random_uuid()::text,
  article_id text not null default '',
  article_slug text not null default '',
  author_user_id text not null default '',
  from_user_id text not null,
  amount_cents int not null default 0,
  message text not null default '',
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Premium subscription orders
create table if not exists premium_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  plan_id text not null default 'monthly',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- Alert delivery queue + provider config
create table if not exists alert_provider_config (
  id int primary key default 1 check (id = 1),
  sms_enabled boolean not null default false,
  whatsapp_enabled boolean not null default false,
  sms_api_url text not null default '',
  sms_api_key text not null default '',
  sms_sender_id text not null default '',
  whatsapp_api_url text not null default '',
  whatsapp_api_key text not null default '',
  updated_at timestamptz not null default now()
);
insert into alert_provider_config (id) values (1) on conflict do nothing;

create table if not exists alert_send_queue (
  id text primary key default gen_random_uuid()::text,
  channel text not null default 'sms',
  phone text not null,
  body text not null,
  status text not null default 'pending', -- pending | sent | failed
  attempts int not null default 0,
  last_error text not null default '',
  ref_type text not null default '',
  ref_id text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

-- Open feed status stories (Facebook-like)
create table if not exists open_feed_statuses (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  author_name text not null default '',
  author_handle text not null default '',
  body text not null default '',
  media_url text not null default '',
  media_type text not null default 'none', -- none | image | video
  visibility text not null default 'public',
  status text not null default 'visible', -- visible | hidden | deleted
  reaction_count int not null default 0,
  comment_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists open_feed_statuses_created_idx on open_feed_statuses (created_at desc);

create table if not exists open_feed_status_reactions (
  id text primary key default gen_random_uuid()::text,
  status_id text not null references open_feed_statuses(id) on delete cascade,
  user_id text not null,
  reaction text not null default 'like', -- like | love | haha | wow | sad | angry
  created_at timestamptz not null default now(),
  unique (status_id, user_id)
);

create table if not exists open_feed_status_comments (
  id text primary key default gen_random_uuid()::text,
  status_id text not null references open_feed_statuses(id) on delete cascade,
  user_id text not null,
  author_name text not null default '',
  body text not null,
  parent_id text not null default '',
  status text not null default 'visible',
  created_at timestamptz not null default now()
);
create index if not exists open_feed_status_comments_idx on open_feed_status_comments (status_id, created_at);

-- Revenue attribution
create table if not exists revenue_attribution (
  id text primary key default gen_random_uuid()::text,
  feature_key text not null,
  order_id text not null default '',
  amount_cents int not null default 0,
  user_id text not null default '',
  path text not null default '',
  referrer text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  created_at timestamptz not null default now()
);

-- Auto-renew jobs
create table if not exists billing_auto_renew (
  id text primary key default gen_random_uuid()::text,
  feature_key text not null,
  user_id text not null,
  ref_id text not null default '',
  amount_cents int not null default 0,
  interval_hours int not null default 24,
  next_run_at timestamptz not null,
  active boolean not null default true,
  last_status text not null default '',
  created_at timestamptz not null default now()
);

-- Saved search alerts (user product)
create table if not exists saved_search_alerts (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  query text not null,
  channel text not null default 'email',
  phone text not null default '',
  email text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending',
  ends_at timestamptz,
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- Partner feed ingestion
create table if not exists partner_feeds (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  feed_url text not null,
  enabled boolean not null default true,
  last_fetched_at timestamptz,
  last_status text not null default '',
  item_count int not null default 0,
  created_at timestamptz not null default now()
);

-- SMTP mass / security alert log
create table if not exists email_outbox (
  id text primary key default gen_random_uuid()::text,
  to_email text not null,
  subject text not null,
  body text not null default '',
  kind text not null default 'transactional', -- transactional | mass | security
  status text not null default 'pending',
  attempts int not null default 0,
  last_error text not null default '',
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

insert into feature_stk_enabled (feature_key, enabled, min_cents, label) values
  ('courses', true, 100, 'Course enrollment'),
  ('newsletter', true, 100, 'Newsletter plan'),
  ('tips', true, 100, 'Article tip'),
  ('events', true, 100, 'Event tickets'),
  ('premium', true, 100, 'Premium subscription'),
  ('saved_search_alerts', true, 100, 'Saved search alerts')
on conflict (feature_key) do update set enabled = true;

insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values
  ('events', 'Events', 'Discover events and buy tickets.', true, true, true, true, true, 52, '🎫', '/events', 'events'),
  ('premium', 'Premium', 'Ad-light premium membership.', true, true, true, true, false, 53, '💎', '/premium', 'premium'),
  ('open_feed_status', 'Status stories', 'Share a status on Open Feed.', true, false, false, false, false, 54, '💬', '/open-feed', 'open_feed'),
  ('saved_search_alerts', 'Search alerts', 'Get notified when new matches appear.', true, true, true, false, false, 55, '🔔', '/alerts/search', 'saved_search')
on conflict (key) do update set enabled = true, href = excluded.href;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
  ('nav_events', 'Events', '/events', 'top', 'events', true, 50),
  ('nav_premium', 'Premium', '/premium', 'top', 'premium', true, 51),
  ('ft_events', 'Events', '/events', 'footer', 'events', true, 50)
on conflict (id) do nothing;

insert into daily_revenue_settings (feature_key, enabled, label, description, price_cents, duration_hours)
values
  ('events', true, 'Event tickets', 'Paid event entry', 50000, 0),
  ('premium', true, 'Premium monthly', 'Premium membership', 49900, 720),
  ('saved_search_alerts', true, 'Saved search alerts', 'Watch a search query', 3000, 168)
on conflict (feature_key) do nothing;
