-- ============================================================
-- 0113 Self-serve revenue catalog (43 products, skip video pre-roll)
-- Scalable placements, buyer portal, email digests, OTP security
-- AdSense-safe display flags (sidebar/rail, not in-body "pay to pin")
-- ============================================================

-- Product catalog (admin enable, price, auto-fulfill)
create table if not exists self_serve_products (
  product_key text primary key,
  label text not null,
  category text not null default 'general', -- ads | unlock | marketplace | jobs | creator | data | micro | retention
  description text not null default '',
  price_cents int not null default 0,
  duration_hours int not null default 24,
  enabled boolean not null default true,
  auto_fulfill boolean not null default true, -- no admin approval
  display_mode text not null default 'rail', -- rail | sidebar | page | none (AdSense-safe)
  max_concurrent int not null default 0, -- 0 = unlimited; rotation when exceeded
  sort_order int not null default 100,
  config jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

insert into self_serve_products (product_key, label, category, description, price_cents, duration_hours, display_mode, sort_order) values
  ('push_sponsor', 'Push notification sponsorship', 'ads', 'Sponsor one push blast', 150000, 24, 'page', 10),
  ('article_product_pin', 'In-article product card', 'ads', 'Pin product card beside a story for 24h', 25000, 24, 'rail', 20),
  ('comment_highlight', 'Featured comment', 'ads', 'Highlight your comment for N hours', 5000, 12, 'rail', 30),
  ('search_takeover', 'Search keyword takeover', 'ads', 'Top result for a keyword for 1 day', 80000, 24, 'page', 40),
  ('category_skin', 'Category section skin', 'ads', 'Sponsor Football/Business section 24h', 200000, 24, 'page', 50),
  ('whatsapp_boost', 'WhatsApp channel boost', 'ads', 'Paid share to channel list', 50000, 24, 'page', 70),
  ('powered_by_badge', 'Powered-by tool badge', 'ads', 'Monthly sponsor on utility tools', 300000, 720, 'rail', 80),
  ('contact_unlock', 'Reveal contact', 'unlock', 'Unlock phone/email once', 3000, 0, 'none', 90),
  ('anon_tip_message', 'Anonymous tip + message', 'unlock', 'Higher-tier tip with private message', 10000, 0, 'none', 100),
  ('priority_review', 'Priority story review', 'unlock', 'Jump editorial queue', 15000, 0, 'none', 110),
  ('comment_boost', 'Boost comment position', 'unlock', 'Higher in thread for N hours', 4000, 6, 'rail', 120),
  ('temp_verify_badge', 'Temporary verification badge', 'unlock', '24–72h social-proof badge', 20000, 72, 'rail', 130),
  ('profile_theme', 'Custom profile theme', 'unlock', 'Cosmetic frame/theme', 8000, 720, 'rail', 140),
  ('poll_crosstabs', 'Full poll crosstabs', 'unlock', 'Detailed election/poll breakdown', 5000, 0, 'none', 150),
  ('article_pdf', 'Branded article PDF', 'unlock', 'Download as PDF', 2000, 0, 'none', 160),
  ('sms_article', 'SMS this article', 'unlock', 'Send article link by SMS', 1500, 0, 'none', 170),
  ('urgent_listing', 'Urgent listing flag', 'marketplace', 'Expires tonight flag', 5000, 12, 'rail', 180),
  ('multicity_repost', 'Multi-city repost pack', 'marketplace', 'List in several towns', 12000, 168, 'none', 190),
  ('buyer_request', 'Buyer request post', 'marketplace', 'I need X in town Y', 3000, 72, 'page', 200),
  ('escrow_fee', 'Escrow / deposit fee', 'marketplace', 'Platform hold fee', 0, 0, 'none', 210),
  ('seller_sla_badge', 'Seller response SLA badge', 'marketplace', 'Replies in 1h badge', 15000, 720, 'rail', 220),
  ('urgent_hiring', 'Urgent hiring flash', 'jobs', 'Homepage jobs strip flash', 20000, 24, 'rail', 230),
  ('candidate_spotlight', 'Candidate spotlight', 'jobs', 'Featured candidates strip', 10000, 72, 'rail', 240),
  ('employer_inbox_priority', 'Employer inbox priority', 'jobs', 'Applications sorted top 7d', 25000, 168, 'none', 250),
  ('skill_test_unlock', 'Skill test unlock', 'jobs', 'Take visible employer test', 5000, 0, 'none', 260),
  ('interview_booking_fee', 'Interview slot booking', 'jobs', 'Platform cut on booking', 3000, 0, 'none', 270),
  ('ama_ticket', 'Paid AMA / Q&A ticket', 'creator', 'Per-session ticket', 5000, 0, 'page', 280),
  ('exclusive_thread', 'Exclusive subscriber thread', 'creator', 'Article-side exclusive discussion', 0, 0, 'none', 290),
  ('reprint_license', 'Syndicated reprint license', 'creator', 'Republish one story', 50000, 0, 'none', 300),
  ('photo_desk', 'Photo desk purchase', 'creator', 'Buy article image rights', 15000, 0, 'none', 310),
  ('newsletter_guest_tip', 'Newsletter guest tip slot', 'creator', 'One paragraph in newsletter', 40000, 0, 'page', 320),
  ('csv_export_pass', 'CSV export pass', 'data', 'Tenders/jobs export daily/weekly', 30000, 168, 'none', 330),
  ('competitor_alerts', 'Competitor mention alerts', 'data', 'Keyword monitoring', 80000, 720, 'none', 340),
  ('embed_widget_license', 'Embeddable widget license', 'data', 'Headlines widget for other sites', 150000, 720, 'none', 350),
  ('county_whitelabel', 'White-label county page', 'data', 'Sponsored county hub', 500000, 720, 'page', 360),
  ('sticker_pack', 'Sticker / reaction pack', 'micro', 'Live & comment stickers', 2000, 720, 'none', 370),
  ('prediction_rematch', 'Extra prediction pick', 'micro', 'Rematch after free entry', 1000, 24, 'none', 380),
  ('leaderboard_highlight', 'Leaderboard name highlight', 'micro', '24h highlight', 3000, 24, 'rail', 390),
  ('gift_premium_day', 'Gift a premium day', 'micro', 'Gift 24h premium to a friend', 15000, 24, 'none', 400),
  ('streak_freeze', 'Streak freeze', 'retention', 'Keep streak on a missed day', 2000, 24, 'none', 410),
  ('early_briefing', 'Early access briefing', 'retention', 'Tomorrow briefing tonight', 3000, 12, 'none', 420),
  ('adfree_hour', 'Ad-free hour', 'retention', 'Impulse ad-free without full premium', 1500, 1, 'none', 430),
  ('offline_pack', 'Offline pack of the day', 'retention', 'Morning edition download', 2500, 24, 'none', 440)
on conflict (product_key) do nothing;

-- Orders (scalable; never load all in UI)
create table if not exists self_serve_orders (
  id text primary key default gen_random_uuid()::text,
  product_key text not null,
  buyer_user_id text not null default '',
  buyer_email text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | active | expired | refunded | cancelled
  payment_ref text not null default '',
  payment_method text not null default '',
  target_ref text not null default '', -- article id, comment id, keyword, listing id…
  target_meta jsonb not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  auto_fulfilled boolean not null default false,
  performance_json jsonb not null default '{}', -- impressions, clicks, reactions
  notify_email boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sso_status_idx on self_serve_orders (status, product_key, ends_at desc);
create index if not exists sso_buyer_email_idx on self_serve_orders (buyer_email, created_at desc);
create index if not exists sso_buyer_user_idx on self_serve_orders (buyer_user_id, created_at desc);
create index if not exists sso_target_idx on self_serve_orders (product_key, target_ref, status);

-- Active placements for display (paginated, fair rotation by score)
create table if not exists self_serve_placements (
  id text primary key default gen_random_uuid()::text,
  order_id text not null,
  product_key text not null,
  slot text not null default 'rail', -- rail | sidebar | search | jobs_strip | category | profile
  target_ref text not null default '',
  title text not null default '',
  body text not null default '',
  cta_url text not null default '',
  image_url text not null default '',
  score double precision not null default 0, -- for ranking among millions
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
create index if not exists ssp_slot_active_idx on self_serve_placements (slot, status, ends_at, score desc);
create index if not exists ssp_order_idx on self_serve_placements (order_id);

-- Buyer portal accounts (optional; magic login via email)
create table if not exists buyer_portals (
  id text primary key default gen_random_uuid()::text,
  email text not null unique,
  user_id text not null default '',
  temp_password_hash text not null default '',
  earn_opt_in boolean not null default false,
  notify_performance boolean not null default true,
  notify_receipts boolean not null default true,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Email outbox (receipts + performance digests)
create table if not exists self_serve_email_outbox (
  id text primary key default gen_random_uuid()::text,
  to_email text not null,
  subject text not null,
  body text not null default '',
  kind text not null default 'receipt', -- receipt | performance | otp | portal_invite
  order_id text not null default '',
  status text not null default 'pending', -- pending | sent | failed | skipped
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists sseo_pending_idx on self_serve_email_outbox (status, created_at);

-- OTP for payout / payment-detail changes
create table if not exists security_otps (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  channel text not null default 'email', -- email | phone
  purpose text not null, -- payout_change | withdraw | payment_method
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists security_otps_user_idx on security_otps (user_id, purpose, created_at desc);

-- Bybit UID link (verified, not guessed)
create table if not exists bybit_uid_links (
  user_id text primary key,
  bybit_uid text not null,
  verified boolean not null default false,
  verified_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists bybit_uid_unique on bybit_uid_links (bybit_uid);

-- Display policy (AdSense-safe)
create table if not exists monetization_display_policy (
  id int primary key default 1 check (id = 1),
  show_self_serve_in_body boolean not null default false, -- Google-sensitive
  show_self_serve_in_rail boolean not null default true,
  show_self_serve_in_sidebar boolean not null default true,
  show_self_serve_nav boolean not null default true,
  label_as_sponsored boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into monetization_display_policy (id) values (1) on conflict do nothing;

-- Buyer requests board
create table if not exists buyer_requests (
  id text primary key default gen_random_uuid()::text,
  order_id text not null default '',
  title text not null,
  body text not null default '',
  town text not null default '',
  category text not null default '',
  status text not null default 'open',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Wire payment methods for catalog
insert into feature_stk_enabled (feature_key, enabled, label, min_cents)
select product_key, true, label, 100 from self_serve_products
on conflict (feature_key) do update set enabled = true;

insert into feature_payment_methods (feature_key, method_code, method, enabled)
select p.product_key,
       case when m = 'mpesa_stk' then 'mpesa' else m end,
       m,
       true
from self_serve_products p
cross join (values ('mpesa_stk'),('wallet'),('paypal'),('bank'),('bybit'),('cashia'),('usdt')) as x(m)
on conflict do nothing;
