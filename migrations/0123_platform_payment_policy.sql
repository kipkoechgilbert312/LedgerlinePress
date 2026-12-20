-- Platform-first money: all receipts via LedgerlinePress; user wallets; withdraw to preferred method.
-- Direct pay-to-user only if explicitly allowed.

create table if not exists platform_payment_policy (
  id int primary key default 1 check (id = 1),
  force_platform_collect boolean not null default true,
  allow_direct_receive_global boolean not null default false,
  -- if true, users with allow_direct_receive on profile may show direct pay details
  require_agreed_terms_for_direct boolean not null default true,
  withdraw_enabled boolean not null default true,
  withdraw_min_cents int not null default 1, -- allow cents
  withdraw_max_cents int not null default 50000000,
  withdraw_fee_bps int not null default 0, -- % of amount
  withdraw_fee_flat_cents int not null default 0,
  withdraw_auto_disburse boolean not null default false, -- try M-Pesa B2C automatically
  deposit_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into platform_payment_policy (id) values (1) on conflict do nothing;

-- Platform inbound accounts (where customers/users pay LedgerlinePress)
create table if not exists platform_receive_accounts (
  id text primary key default gen_random_uuid()::text,
  kind text not null, -- mpesa_till | mpesa_paybill | mpesa_phone | airtel | bank | paypal | other
  label text not null,
  identifier text not null default '',
  account_name text not null default '',
  bank_name text not null default '',
  instructions text not null default '',
  is_default boolean not null default false,
  active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

insert into platform_receive_accounts (id, kind, label, identifier, is_default, sort_order) values
  ('pra-mpesa-default', 'mpesa_phone', 'LedgerlinePress M-Pesa', '', true, 10)
on conflict (id) do nothing;

alter table profiles add column if not exists allow_direct_receive boolean not null default false;
alter table profiles add column if not exists direct_receive_terms_accepted_at timestamptz;
alter table profiles add column if not exists withdraw_method text not null default 'mpesa_phone';
alter table profiles add column if not exists withdraw_phone text not null default '';
alter table profiles add column if not exists withdraw_till text not null default '';
alter table profiles add column if not exists withdraw_paybill text not null default '';
alter table profiles add column if not exists withdraw_account text not null default '';
alter table profiles add column if not exists withdraw_airtel_phone text not null default '';
alter table profiles add column if not exists withdraw_bank_name text not null default '';
alter table profiles add column if not exists withdraw_bank_account text not null default '';

-- Ensure wallet table exists
create table if not exists user_wallets (
  user_id text primary key,
  available_cents int not null default 0,
  pending_cents int not null default 0,
  currency text not null default 'KES',
  updated_at timestamptz not null default now()
);

create table if not exists wallet_ledger (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  kind text not null, -- credit | debit | withdraw_fee | deposit | adjustment
  amount_cents int not null,
  balance_after_cents int not null default 0,
  ref_type text not null default '',
  ref_id text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists wallet_ledger_user_idx on wallet_ledger (user_id, created_at desc);

alter table user_withdraw_requests add column if not exists fee_cents int not null default 0;
alter table user_withdraw_requests add column if not exists net_cents int not null default 0;
alter table user_withdraw_requests add column if not exists disbursement_ref text not null default '';
alter table user_withdraw_requests add column if not exists destination_snapshot text not null default '';

create table if not exists user_deposit_intents (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  amount_cents int not null,
  status text not null default 'pending', -- pending | confirmed | cancelled
  payment_ref text not null default '',
  method text not null default 'mpesa_stk',
  created_at timestamptz not null default now(),
  confirmed_at timestamptz
);
insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values ('wallet_deposit', true, 'Wallet deposit', 1) on conflict (feature_key) do update set enabled = true;
