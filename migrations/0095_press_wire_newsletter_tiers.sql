-- Press release wire + premium newsletter tier upgrades

-- ── Press release wire ───────────────────────────────────────────
alter table site_settings add column if not exists press_wire_enabled boolean not null default true;
alter table site_settings add column if not exists press_wire_moderation text not null default 'review'; -- open | review

create table if not exists press_release_packages (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  distribution text not null default 'site', -- site | site_newsletter | network
  days_featured int not null default 7,
  include_homepage boolean not null default false,
  include_newsletter boolean not null default false,
  active boolean not null default true,
  sort_order int not null default 100
);

insert into press_release_packages (id, name, description, price_cents, distribution, days_featured, include_homepage, include_newsletter, sort_order) values
  ('pr_basic', 'Basic wire', 'Published on press wire for 7 days', 150000, 'site', 7, false, false, 10),
  ('pr_plus', 'Wire + homepage', 'Wire listing + homepage strip for 14 days', 350000, 'site', 14, true, false, 20),
  ('pr_premium', 'Wire + newsletter', 'Homepage + inclusion in premium newsletter window', 750000, 'site_newsletter', 21, true, true, 30)
on conflict (id) do nothing;

create table if not exists press_releases (
  id text primary key,
  company_name text not null,
  contact_email text not null default '',
  contact_phone text not null default '',
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  media_urls text not null default '[]',
  package_id text not null default '',
  amount_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  status text not null default 'draft', -- draft | pending_payment | pending_review | published | rejected | expired
  submitted_by text not null default '',
  featured_until timestamptz,
  published_at timestamptz,
  views int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists press_releases_status_idx on press_releases (status, published_at desc);

-- ── Newsletter tier enrichment ───────────────────────────────────
alter table newsletter_plans add column if not exists tier text not null default 'general'; -- daily | business | sports | general
alter table newsletter_plans add column if not exists cadence text not null default 'weekly'; -- daily | weekly

-- Ensure named tiers exist (daily brief, business, sports)
insert into newsletter_plans (id, name, slug, description, price_cents, period_days, currency, enabled, sort_order, tier, cadence)
values
  ('nl_daily_brief', 'Daily Brief', 'daily-brief', 'Weekday morning digest of top stories.', 30000, 30, 'KES', true, 5, 'daily', 'daily'),
  ('nl_business', 'Business Digest', 'business', 'Markets, deals, and policy for professionals.', 50000, 30, 'KES', true, 6, 'business', 'weekly'),
  ('nl_sports', 'Sports Digest', 'sports', 'Match reports, tables, and weekend previews.', 40000, 30, 'KES', true, 7, 'sports', 'weekly')
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  enabled = true,
  tier = excluded.tier,
  cadence = excluded.cadence;

alter table newsletter_issues add column if not exists tier text not null default 'general';
alter table newsletter_issues add column if not exists plan_slug text not null default '';

alter table profiles add column if not exists newsletter_plan_ids text not null default '[]'; -- JSON array of active plan ids
