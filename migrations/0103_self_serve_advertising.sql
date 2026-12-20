-- ============================================================
-- 0103 Self-serve advertising for businesses
-- Businesses register → select placement → upload advert →
-- choose campaign dates → pay → track performance
-- Revenue: sponsored articles, homepage/category ads,
-- newsletter sponsorships, featured business announcements
-- ============================================================

-- Expand house_ads for campaign date control + category targeting
alter table house_ads add column if not exists placement_type text not null default 'display';
  -- display | sponsored_article | newsletter | featured_business | category
alter table house_ads add column if not exists category_slug text not null default '';
alter table house_ads add column if not exists campaign_name text not null default '';
alter table house_ads add column if not exists budget_cents int not null default 0;
alter table house_ads add column if not exists notes text not null default '';
alter table house_ads add column if not exists admin_notes text not null default '';
alter table house_ads add column if not exists approved_at timestamptz;
alter table house_ads add column if not exists approved_by text not null default '';

-- Placement catalog (what businesses can buy)
create table if not exists ad_placements (
  id text primary key,
  name text not null,
  description text not null default '',
  placement_keys text not null default '[]', -- JSON: ["home"], ["story"], ["newsletter"], etc.
  placement_type text not null default 'display',
  base_price_cents int not null default 0,
  price_per_day_cents int not null default 0,
  min_days int not null default 1,
  max_days int not null default 90,
  premium boolean not null default false,
  enabled boolean not null default true,
  sort_order int not null default 100,
  icon text not null default '📢',
  features text not null default '[]', -- JSON list of bullet features
  created_at timestamptz not null default now()
);

insert into ad_placements (
  id, name, description, placement_keys, placement_type,
  base_price_cents, price_per_day_cents, min_days, max_days, premium, sort_order, icon, features
) values
  (
    'pl_homepage',
    'Homepage banner',
    'Premium slot on the Ledgerline homepage. Highest visibility.',
    '["home"]',
    'display',
    500000, 25000, 3, 30, true, 10, '🏠',
    '["Top of homepage","Labeled Sponsored","Impression + click tracking"]'
  ),
  (
    'pl_category',
    'Category page ad',
    'Appear on a chosen category (Business, Tech, Lifestyle, etc.).',
    '["section"]',
    'category',
    200000, 12000, 3, 60, false, 20, '📂',
    '["Category listing strip","Optional blink","Performance dashboard"]'
  ),
  (
    'pl_story_rail',
    'Article rail & in-content',
    'Display alongside and between stories site-wide.',
    '["story","rail"]',
    'display',
    150000, 10000, 3, 30, false, 30, '📰',
    '["Story pages + sidebar","Rotation with house ads"]'
  ),
  (
    'pl_sponsored_article',
    'Sponsored article',
    'Native sponsored story published under Sponsored with your branding.',
    '["sponsored_article"]',
    'sponsored_article',
    1500000, 0, 7, 30, true, 40, '✍️',
    '["Editor-reviewed native article","Homepage + category placement","Shareable URL"]'
  ),
  (
    'pl_newsletter',
    'Newsletter sponsorship',
    'Logo + short copy in the Ledgerline email newsletter.',
    '["newsletter"]',
    'newsletter',
    800000, 0, 1, 4, true, 50, '✉️',
    '["One send per week slot","Logo + CTA link","Subscriber-only audience"]'
  ),
  (
    'pl_featured_business',
    'Featured business announcement',
    'Highlighted business card on directory + homepage strip.',
    '["directory","home"]',
    'featured_business',
    350000, 15000, 7, 90, true, 60, '🏢',
    '["Directory spotlight","Homepage strip","Badge on listing"]'
  ),
  (
    'pl_all_sites',
    'Site-wide premium',
    'Home + story + rail + classifieds + courses for maximum reach.',
    '["home","story","rail","classifieds","courses","community"]',
    'display',
    450000, 20000, 7, 30, true, 70, '🌐',
    '["All major slots","Premium priority","Full analytics"]'
  )
on conflict (id) do nothing;

-- Keep ad_packages in sync with popular placement bundles
insert into ad_packages (id, name, description, price_cents, duration_days, placements, premium, sort_order) values
  ('ap_homepage_week', 'Homepage week', 'Homepage banner for 7 days.', 675000, 7, '["home"]', true, 15),
  ('ap_sponsored', 'Sponsored article', 'Native sponsored story package.', 1500000, 14, '["sponsored_article"]', true, 25),
  ('ap_newsletter', 'Newsletter sponsor', 'One newsletter sponsorship slot.', 800000, 7, '["newsletter"]', true, 35),
  ('ap_featured_biz', 'Featured business 30d', 'Directory + homepage business spotlight.', 800000, 30, '["directory","home"]', true, 45)
on conflict (id) do nothing;

-- Campaign orders (links placement + dates + creative)
create table if not exists ad_campaigns (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  business_name text not null default '',
  placement_id text not null default '',
  package_id text not null default '',
  house_ad_id text not null default '',
  title text not null default '',
  body text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  category_slug text not null default '',
  placement_type text not null default 'display',
  start_date date,
  end_date date,
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'draft',
  -- draft | pending_review | awaiting_payment | paid | live | paused | rejected | completed | cancelled
  payment_method text not null default '',
  payment_ref text not null default '',
  phone text not null default '',
  checkout_request_id text not null default '',
  impressions int not null default 0,
  clicks int not null default 0,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  live_at timestamptz,
  completed_at timestamptz
);

-- Compatibility with the original advertiser_accounts-based campaigns.
alter table ad_campaigns
  add column if not exists user_id text not null default '',
  add column if not exists business_name text not null default '',
  add column if not exists placement_id text not null default '',
  add column if not exists package_id text not null default '',
  add column if not exists house_ad_id text not null default '',
  add column if not exists title text not null default '',
  add column if not exists body text not null default '',
  add column if not exists image_url text not null default '',
  add column if not exists link_url text not null default '',
  add column if not exists category_slug text not null default '',
  add column if not exists placement_type text not null default 'display',
  add column if not exists start_date date,
  add column if not exists end_date date,
  add column if not exists amount_cents integer not null default 0,
  add column if not exists currency text not null default 'KES',
  add column if not exists payment_method text not null default '',
  add column if not exists payment_ref text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists checkout_request_id text not null default '',
  add column if not exists impressions integer not null default 0,
  add column if not exists clicks integer not null default 0,
  add column if not exists admin_notes text not null default '',
  add column if not exists paid_at timestamptz,
  add column if not exists live_at timestamptz,
  add column if not exists completed_at timestamptz;

-- Preserve legacy advertiser and campaign information.
update ad_campaigns c
set
  user_id = coalesce(nullif(c.user_id, ''), a.user_id, ''),
  business_name = coalesce(nullif(c.business_name, ''), a.organization, ''),
  title = coalesce(nullif(c.title, ''), c.name, ''),
  amount_cents = case
    when c.amount_cents = 0 then c.budget_cents
    else c.amount_cents
  end,
  start_date = coalesce(c.start_date, (c.start_at at time zone 'UTC')::date),
  end_date = coalesce(c.end_date, (c.end_at at time zone 'UTC')::date)
from advertiser_accounts a
where c.advertiser_id = a.id;

create index if not exists ad_campaigns_user_idx on ad_campaigns (user_id, created_at desc);
create index if not exists ad_campaigns_status_idx on ad_campaigns (status, start_date, end_date);

-- Daily performance rollup (optional; impressions/clicks also live on house_ads + campaigns)
create table if not exists ad_campaign_stats_daily (
  campaign_id text not null,
  day date not null,
  impressions int not null default 0,
  clicks int not null default 0,
  primary key (campaign_id, day)
);

-- Feature registry / nav already has 'ads' from 0055; refresh copy
insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values (
  'ads',
  'Advertise',
  'Buy homepage, category, sponsored article, newsletter and featured-business placements directly.',
  true, true, true, true, true, 55, '📢', '/advertise', 'ads'
)
on conflict (key) do update set
  description = excluded.description,
  href = excluded.href,
  enabled = true;

insert into feature_terms (feature_key, title, summary, body_md) values
(
  'ads',
  'Advertise on Ledgerline',
  'Register, pick a placement, upload your creative, choose dates, pay, and track results from your dashboard.',
  E'## Self-serve advertising\n\n1. **Register / sign in** on Ledgerline.\n2. **Choose a placement**: homepage, category page, article rail, sponsored article, newsletter sponsorship, or featured business.\n3. **Upload your advert** (headline, image, link, optional blink).\n4. **Select campaign start and end dates**.\n5. **Pay** via M-Pesa STK, wallet, or invoice.\n6. **Track impressions and clicks** on your advertiser dashboard.\n\n### How Ledgerline earns\n- Sponsored article fees\n- Homepage and category-page advertising\n- Newsletter sponsorships\n- Featured business announcements\n\nPaid campaigns go live after payment (and light review for sponsored articles). Free trial slots may require admin approval.'
)
on conflict (feature_key) do update set
  title = excluded.title,
  summary = excluded.summary,
  body_md = excluded.body_md;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order)
values
  ('nav_advertise', 'Advertise', '/advertise', 'top', 'ads', true, 45),
  ('ft_advertise', 'Advertise', '/advertise', 'footer', 'ads', true, 45),
  ('nav_ad_dash', 'My ads', '/advertise/dashboard', 'top', 'ads', true, 46)
on conflict (id) do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('advertise', true, 'Advertise page'),
  ('advertise_dashboard', true, 'Advertiser dashboard')
on conflict (page_key) do nothing;
