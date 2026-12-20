-- Phase 4: public phone toggle + brand domain / from-email for long-term ownership
alter table site_settings
  add column if not exists show_contact_phone boolean not null default true;

alter table site_settings
  add column if not exists brand_domain text not null default '';

alter table site_settings
  add column if not exists brand_from_email text not null default '';

-- Optional: code backup metadata already in 0129; ensure ownership notes table
create table if not exists platform_ownership_notes (
  id text primary key,
  title text not null,
  body text not null default '',
  updated_by text not null default '',
  updated_at timestamptz not null default now()
);

insert into platform_ownership_notes (id, title, body)
values
  ('sop_publish', 'How the desk publishes', '1. Author files story\n2. SEO quality gate must pass\n3. Editor approves\n4. IndexNow + news sitemap pick up the URL\n5. Corrections via /corrections'),
  ('sop_ads', 'How ads are reviewed', '1. Advertiser creates campaign on /advertise\n2. Free trials and sponsored articles need review\n3. Desk approves in self-serve admin\n4. Placement map controls surfaces\n5. Multiple ad networks avoid single-vendor lock-in'),
  ('sop_payouts', 'How authors are paid', '1. Approved stories earn per site rates\n2. Wallet holds balances\n3. Payouts via M-Pesa and/or bank on payout day\n4. Accountants review bulk payouts\n5. Keep payment rails diversified')
on conflict (id) do nothing;
