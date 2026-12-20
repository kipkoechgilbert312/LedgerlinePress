-- Tender / RFP board — government & corporate tenders; bidder subscriptions

alter table site_settings add column if not exists tenders_enabled boolean not null default true;
alter table site_settings add column if not exists tenders_posting_fee_cents int not null default 0;
alter table site_settings add column if not exists tenders_require_subscription_to_bid boolean not null default true;
alter table site_settings add column if not exists tenders_page_title text not null default 'Tenders & RFPs';
alter table site_settings add column if not exists tenders_page_subtitle text not null default 'Government and corporate tenders. Subscribe to bid.';

create table if not exists tender_categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  sort_order int not null default 100
);

insert into tender_categories (id, name, slug, sort_order) values
  ('tc_gov', 'Government', 'government', 10),
  ('tc_corp', 'Corporate', 'corporate', 20),
  ('tc_ngo', 'NGO / Development', 'ngo', 30),
  ('tc_construction', 'Construction', 'construction', 40),
  ('tc_ict', 'ICT / Technology', 'ict', 50),
  ('tc_supplies', 'Goods & Supplies', 'supplies', 60),
  ('tc_services', 'Professional Services', 'services', 70),
  ('tc_other', 'Other', 'other', 90)
on conflict (id) do nothing;

create table if not exists tender_subscription_plans (
  id text primary key,
  name text not null,
  description text not null default '',
  price_cents int not null default 0,
  currency text not null default 'KES',
  duration_days int not null default 30,
  max_bids int not null default 50, -- 0 = unlimited
  alerts boolean not null default true,
  active boolean not null default true,
  sort_order int not null default 100
);

insert into tender_subscription_plans (id, name, description, price_cents, duration_days, max_bids, sort_order) values
  ('tender_basic', 'Bidder Basic', 'View full docs + up to 10 bids / month', 200000, 30, 10, 10),
  ('tender_pro', 'Bidder Pro', 'Unlimited bids + email alerts', 500000, 30, 0, 20),
  ('tender_pro_90', 'Bidder Pro 90 days', 'Quarterly Pro access', 1200000, 90, 0, 30)
on conflict (id) do nothing;

create table if not exists tender_subscriptions (
  id text primary key,
  user_id text not null,
  plan_id text not null,
  plan_name text not null default '',
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | active | expired | cancelled
  payment_method text not null default '',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  bids_used int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists tender_subscriptions_user_idx on tender_subscriptions (user_id, ends_at desc);

create table if not exists tenders (
  id text primary key,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  category_id text not null default 'tc_other',
  organization text not null default '',
  organization_type text not null default 'government', -- government | corporate | ngo | other
  location_name text not null default '',
  country text not null default 'KE',
  reference_code text not null default '',
  budget_text text not null default '',
  closing_at timestamptz,
  published_at timestamptz,
  status text not null default 'draft', -- draft | published | closed | cancelled
  document_urls text not null default '[]', -- JSON array of {url,label}
  contact_email text not null default '',
  contact_phone text not null default '',
  posted_by text not null default '',
  is_featured boolean not null default false,
  views int not null default 0,
  bids_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tenders_status_closing_idx on tenders (status, closing_at);
create index if not exists tenders_category_idx on tenders (category_id);

create table if not exists tender_bids (
  id text primary key,
  tender_id text not null references tenders(id) on delete cascade,
  user_id text not null,
  company_name text not null default '',
  proposal_summary text not null default '',
  document_url text not null default '',
  amount_cents int not null default 0,
  status text not null default 'submitted', -- submitted | under_review | shortlisted | rejected | withdrawn
  created_at timestamptz not null default now()
);
create index if not exists tender_bids_tender_idx on tender_bids (tender_id, created_at desc);
create unique index if not exists tender_bids_user_tender_uidx on tender_bids (tender_id, user_id);

alter table profiles add column if not exists tender_subscriber_until timestamptz;
alter table profiles add column if not exists tender_plan_id text not null default '';
