-- Newsroom float / receiving-account balances
-- Admin can top up any account; balances reflect on the dashboard.

create table if not exists float_accounts (
  id text primary key,
  kind text not null check (kind in (
    'mpesa_till', 'mpesa_paybill', 'mpesa_phone', 'bank', 'paypal', 'other'
  )),
  label text not null default '',
  -- Optional link to the identifiers stored in site_settings
  identifier text not null default '',
  currency text not null default 'KES',
  balance_cents bigint not null default 0,
  low_threshold_cents bigint not null default 0,
  notes text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists float_ledger (
  id text primary key,
  account_id text not null references float_accounts (id) on delete cascade,
  kind text not null check (kind in (
    'topup', 'adjustment', 'payout_out', 'sponsorship_in', 'claim_in', 'transfer', 'fee', 'other'
  )),
  amount_cents bigint not null,
  balance_after_cents bigint not null,
  note text not null default '',
  ref text not null default '',
  actor_id text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists float_ledger_account_idx on float_ledger (account_id, created_at desc);

-- Seed default accounts from common receiving slots (empty identifiers until admin fills settings)
insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order)
values
  ('float-mpesa-till', 'mpesa_till', 'M-Pesa Till', '', 'KES', 0, 500000, 10),
  ('float-mpesa-paybill', 'mpesa_paybill', 'M-Pesa Paybill', '', 'KES', 0, 500000, 20),
  ('float-mpesa-phone', 'mpesa_phone', 'M-Pesa Phone', '', 'KES', 0, 200000, 30),
  ('float-bank', 'bank', 'Bank account', '', 'KES', 0, 1000000, 40),
  ('float-paypal', 'paypal', 'PayPal', '', 'USD', 0, 10000, 50)
on conflict (id) do nothing;
