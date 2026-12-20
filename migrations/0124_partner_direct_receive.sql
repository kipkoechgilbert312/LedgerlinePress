-- Paid LedgerlinePress partner: after subscription + agreement approval, may publish personal till/phone.
-- Buyer caution terms. Admin platform wallet aggregates.

alter table platform_payment_policy add column if not exists partner_direct_fee_cents int not null default 500000; -- 5000 KES default
alter table platform_payment_policy add column if not exists partner_direct_validity_days int not null default 30;
alter table platform_payment_policy add column if not exists partner_require_admin_approval boolean not null default true;
alter table platform_payment_policy add column if not exists buyer_caution_md text not null default '';

update platform_payment_policy set buyer_caution_md = E'# Buyer caution — LedgerlinePress\n\n1. **Default:** You pay LedgerlinePress. Sellers and partners are paid from their wallet after platform processing.\n2. **Direct pay (partner):** Some verified partners who have paid the partner fee may show a personal till or phone. Treat those as third-party operators.\n3. **Classifieds & marketplace:** Listings may be from many independent sellers. Verify goods and meet in safe places when collecting physical items.\n4. **Tips, jobs, courses:** Prefer official LedgerlinePress checkout. Only use a personal number if the page clearly shows “LedgerlinePress partner”.\n5. Report scams immediately. LedgerlinePress may ban accounts and withhold partner privileges.\n'
where id = 1 and (buyer_caution_md is null or buyer_caution_md = '');

-- Partner agreements (activities they want to run)
create table if not exists partner_agreements (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  activities_json text not null default '[]', -- tips, jobs, courses, classifieds, shop, etc.
  agreed_terms_version text not null default '1',
  statement text not null default '',
  status text not null default 'pending', -- pending | approved | rejected | revoked
  admin_note text not null default '',
  reviewed_by text not null default '',
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists partner_agreements_user_idx on partner_agreements (user_id, status);

create table if not exists partner_direct_subscriptions (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending', -- pending | paid | active | expired | cancelled
  payment_ref text not null default '',
  valid_from timestamptz,
  valid_until timestamptz,
  agreement_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists partner_direct_sub_user_idx on partner_direct_subscriptions (user_id, status, valid_until desc);

alter table profiles add column if not exists partner_direct_until timestamptz;
alter table profiles add column if not exists partner_agreement_id text not null default '';
alter table profiles add column if not exists public_pay_method text not null default '';
alter table profiles add column if not exists public_pay_phone text not null default '';
alter table profiles add column if not exists public_pay_till text not null default '';
alter table profiles add column if not exists public_pay_paybill text not null default '';
alter table profiles add column if not exists public_pay_account text not null default '';
alter table profiles add column if not exists public_pay_note text not null default '';

create table if not exists partner_terms (
  id int primary key default 1 check (id = 1),
  version text not null default '1',
  body_md text not null default '',
  updated_at timestamptz not null default now()
);
insert into partner_terms (id, version, body_md) values (1, '1', E'# LedgerlinePress Partner Agreement\n\nBy applying you agree:\n\n1. You may request permission to publish personal payment details (till, phone, paybill) only after paying the partner subscription fee and receiving approval.\n2. You remain responsible for your buyers, goods, services, and tax compliance.\n3. LedgerlinePress may revoke direct-receive at any time for abuse or scam reports.\n4. Default site payments still go through LedgerlinePress unless a page shows authorized direct pay.\n5. You will not misrepresent yourself as LedgerlinePress staff.\n')
on conflict (id) do nothing;

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('partner_direct_sub', true, 'Partner direct-receive subscription', 100)
on conflict (feature_key) do update set enabled = true;

-- Platform revenue ledger if missing
create table if not exists platform_revenue_ledger (
  id text primary key default gen_random_uuid()::text,
  source text not null default '',
  ref_id text not null default '',
  amount_cents int not null default 0,
  note text not null default '',
  created_at timestamptz not null default now()
);
