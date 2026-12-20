-- SEO revenue suite: Bing, scheduled crawls, programmatic landings, affiliates,
-- email digests, trending widgets, PAA blocks, local SEO packs, PR marketplace,
-- CWV history, hreflang, internal-link suggestions, Discover desk, daily GSC history

-- 1) Daily GSC history (true per-day rows)
create table if not exists seo_gsc_daily (
  id text primary key,
  site_url text not null default '',
  date date not null,
  clicks numeric not null default 0,
  impressions numeric not null default 0,
  ctr numeric not null default 0,
  position numeric not null default 0,
  row_type text not null default 'site', -- site | query | page
  query text,
  page text,
  fetched_at timestamptz not null default now()
);
create unique index if not exists idx_seo_gsc_daily_uq
  on seo_gsc_daily (site_url, date, row_type, coalesce(query,''), coalesce(page,''));
create index if not exists idx_seo_gsc_daily_date on seo_gsc_daily (date desc);

-- 2) Bing Webmaster performance snapshots
create table if not exists seo_bing_settings (
  id int primary key default 1 check (id = 1),
  api_key text not null default '',
  site_url text not null default '',
  last_sync_at timestamptz,
  updated_at timestamptz not null default now()
);
insert into seo_bing_settings (id) values (1) on conflict (id) do nothing;

create table if not exists seo_bing_rows (
  id text primary key,
  site_url text not null default '',
  date date not null,
  query text,
  page text,
  clicks numeric not null default 0,
  impressions numeric not null default 0,
  ctr numeric not null default 0,
  position numeric not null default 0,
  fetched_at timestamptz not null default now()
);
create index if not exists idx_seo_bing_date on seo_bing_rows (date desc);

-- 3) Scheduled crawls + fix queue + alerts
create table if not exists seo_crawl_schedules (
  id text primary key,
  enabled boolean not null default true,
  cron_note text not null default 'daily',
  max_pages int not null default 200,
  alert_email text not null default '',
  last_run_at timestamptz,
  next_run_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists seo_crawl_jobs (
  id text primary key,
  status text not null default 'queued', -- queued | running | done | failed
  pages_checked int not null default 0,
  issues_found int not null default 0,
  started_at timestamptz,
  finished_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists seo_fix_queue (
  id text primary key,
  url text not null,
  issue_type text not null default '',
  severity text not null default 'warn',
  detail text not null default '',
  status text not null default 'open', -- open | in_progress | fixed | dismissed
  assigned_to text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_seo_fix_status on seo_fix_queue (status, severity);

-- 4) Programmatic SEO landings
create table if not exists seo_programmatic_templates (
  id text primary key,
  name text not null,
  path_pattern text not null, -- e.g. /kenya/{county}/{topic}
  title_template text not null default '',
  h1_template text not null default '',
  body_template text not null default '',
  unique_rules text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_programmatic_pages (
  id text primary key,
  template_id text references seo_programmatic_templates(id) on delete set null,
  slug text not null unique,
  title text not null,
  h1 text not null default '',
  body_html text not null default '',
  county text not null default '',
  topic text not null default '',
  city text not null default '',
  meta_description text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_seo_prog_county_topic on seo_programmatic_pages (county, topic);

-- 5) Affiliate / comparison modules
create table if not exists seo_affiliate_offers (
  id text primary key,
  name text not null,
  category text not null default 'general',
  url text not null,
  merchant text not null default '',
  disclosure text not null default 'We may earn a commission if you buy through links on this page.',
  image_url text not null default '',
  price_label text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_affiliate_clicks (
  id text primary key,
  offer_id text not null references seo_affiliate_offers(id) on delete cascade,
  page_path text not null default '',
  user_id text,
  created_at timestamptz not null default now()
);

-- 6) Email capture + digests
create table if not exists seo_email_subscribers (
  id text primary key,
  email text not null unique,
  source_page text not null default '',
  topics text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_digest_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  frequency text not null default 'daily', -- daily | weekly
  subject_template text not null default 'Your LedgerlinePress briefing',
  last_sent_at timestamptz,
  updated_at timestamptz not null default now()
);
insert into seo_digest_settings (id) values (1) on conflict (id) do nothing;

create table if not exists seo_digest_log (
  id text primary key,
  sent_at timestamptz not null default now(),
  recipient_count int not null default 0,
  subject text not null default '',
  note text not null default ''
);

-- 7) People also ask / AI answer blocks (editor-approved only)
create table if not exists seo_paa_blocks (
  id text primary key,
  article_id text,
  article_slug text not null default '',
  question text not null,
  answer_html text not null,
  approved boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_seo_paa_slug on seo_paa_blocks (article_slug, approved);

-- 8) Local SEO packs (SME product)
create table if not exists seo_local_packs (
  id text primary key,
  name text not null,
  price_cents int not null default 0,
  currency text not null default 'KES',
  description text not null default '',
  includes_json text not null default '[]',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_local_pack_orders (
  id text primary key,
  pack_id text references seo_local_packs(id),
  business_name text not null,
  contact_email text not null,
  contact_phone text not null default '',
  city text not null default '',
  status text not null default 'pending', -- pending | paid | in_progress | done
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- 9) Paid SEO packages for businesses
create table if not exists seo_service_packages (
  id text primary key,
  name text not null,
  price_cents int not null default 0,
  currency text not null default 'KES',
  posts_per_month int not null default 4,
  includes_rank_report boolean not null default true,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_service_orders (
  id text primary key,
  package_id text references seo_service_packages(id),
  client_name text not null,
  client_email text not null,
  website_url text not null default '',
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- 10) PR / sponsored post marketplace
create table if not exists seo_pr_packages (
  id text primary key,
  name text not null,
  price_cents int not null default 0,
  currency text not null default 'KES',
  word_min int not null default 400,
  dofollow boolean not null default false,
  disclosure_required boolean not null default true,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists seo_pr_orders (
  id text primary key,
  package_id text references seo_pr_packages(id),
  brand_name text not null,
  contact_email text not null,
  target_url text not null default '',
  brief text not null default '',
  status text not null default 'pending', -- pending | paid | drafting | published | rejected
  payment_ref text not null default '',
  published_article_id text,
  labelled_sponsored boolean not null default true,
  created_at timestamptz not null default now()
);

-- 11) Core Web Vitals history + alerts
create table if not exists seo_cwv_samples (
  id text primary key,
  url text not null,
  strategy text not null default 'mobile',
  lcp_ms numeric,
  cls numeric,
  inp_ms numeric,
  performance_score numeric,
  fetched_at timestamptz not null default now()
);
create index if not exists idx_seo_cwv_url on seo_cwv_samples (url, strategy, fetched_at desc);

create table if not exists seo_cwv_alerts (
  id text primary key,
  url text not null,
  metric text not null,
  threshold numeric not null,
  observed numeric not null,
  notified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12) hreflang / locales
create table if not exists seo_locales (
  id text primary key,
  lang_code text not null unique, -- en, sw
  label text not null,
  path_prefix text not null default '',
  active boolean not null default true
);
insert into seo_locales (id, lang_code, label, path_prefix)
values ('loc_en', 'en', 'English', ''), ('loc_sw', 'sw', 'Kiswahili', '/sw')
on conflict (lang_code) do nothing;

create table if not exists seo_hreflang_map (
  id text primary key,
  canonical_path text not null,
  lang_code text not null,
  localized_path text not null,
  unique (canonical_path, lang_code)
);

-- 13) Internal link suggestions
create table if not exists seo_internal_link_suggestions (
  id text primary key,
  source_slug text not null,
  target_slug text not null,
  anchor_text text not null default '',
  score numeric not null default 0,
  status text not null default 'suggested', -- suggested | applied | dismissed
  created_at timestamptz not null default now()
);

-- 14) News / Discover desk metrics
create table if not exists seo_discover_stats (
  id text primary key,
  article_slug text not null,
  date date not null,
  clicks numeric not null default 0,
  impressions numeric not null default 0,
  source text not null default 'manual', -- manual | gsc | estimate
  created_at timestamptz not null default now()
);
create index if not exists idx_seo_discover_date on seo_discover_stats (date desc);

-- Seed example commercial packs
insert into seo_local_packs (id, name, price_cents, description, includes_json)
values
  ('lp_starter', 'Local SEO Starter', 499900, 'GBP checklist, 10 citations guide, review templates', '["GBP audit checklist","Citation list","Review request templates"]'),
  ('lp_growth', 'Local SEO Growth', 1499900, 'Starter plus monthly content tips and rank snapshot', '["Everything in Starter","Monthly tips","Basic rank snapshot"]')
on conflict (id) do nothing;

insert into seo_service_packages (id, name, price_cents, posts_per_month, description)
values
  ('sp_starter', 'SEO Content Starter', 999900, 4, '4 optimised posts/month + basic rank report'),
  ('sp_growth', 'SEO Content Growth', 2499900, 12, '12 posts/month + rank report + internal link plan')
on conflict (id) do nothing;

insert into seo_pr_packages (id, name, price_cents, word_min, dofollow, description)
values
  ('pr_standard', 'Sponsored article', 2500000, 500, false, 'Sponsored story with clear labelling on LedgerlinePress'),
  ('pr_premium', 'Premium sponsored + social', 4500000, 700, false, 'Sponsored story + social share from official channels')
on conflict (id) do nothing;
