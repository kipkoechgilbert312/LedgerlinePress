-- Money Lockers wallet: deposit → verify → wallet credit → transfer to lock product
-- STK/prompt funds land on platform first, then auto-route to wallet or chosen lock.

create table if not exists savings_wallets (
  user_id text primary key,
  balance_cents bigint not null default 0 check (balance_cents >= 0),
  locked_cents bigint not null default 0 check (locked_cents >= 0),
  currency text not null default 'KES',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists savings_wallet_ledger (
  id text primary key,
  user_id text not null,
  kind text not null, -- deposit | transfer_to_lock | lock_credit | maturity_unlock | admin_adjust | withdraw_hold
  amount_cents bigint not null,
  balance_after_cents bigint not null default 0,
  currency text not null default 'KES',
  status text not null default 'posted' check (status in ('pending', 'posted', 'reversed', 'failed')),
  ref_type text not null default '', -- stk | manual | bank | lock_account | deposit
  ref_id text not null default '',
  product_id text not null default '',
  account_id text not null default '',
  note text not null default '',
  meta_json text not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists savings_wallet_ledger_user_idx on savings_wallet_ledger (user_id, created_at desc);
create index if not exists savings_wallet_ledger_ref_idx on savings_wallet_ledger (ref_type, ref_id);

-- Pending deposits that hit admin/platform first (STK, prompt, bank claim)
create table if not exists savings_wallet_deposits (
  id text primary key,
  user_id text not null,
  amount_cents bigint not null check (amount_cents > 0),
  currency text not null default 'KES',
  method text not null default 'mpesa_stk', -- mpesa_stk | mpesa_prompt | airtel | bank | paypal | manual
  phone text not null default '',
  payment_ref text not null default '',
  checkout_request_id text not null default '',
  merchant_request_id text not null default '',
  -- Where funds should land after LedgerlinePress verification
  destination text not null default 'wallet' check (destination in ('wallet', 'lock')),
  product_id text not null default '',
  account_id text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'stk_sent', 'paid_platform', 'verified', 'credited', 'failed', 'cancelled')),
  platform_received_at timestamptz,
  verified_at timestamptz,
  credited_at timestamptz,
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists savings_wallet_deposits_user_idx on savings_wallet_deposits (user_id, created_at desc);
create index if not exists savings_wallet_deposits_status_idx on savings_wallet_deposits (status, created_at desc);
create unique index if not exists savings_wallet_deposits_payment_ref_uidx
  on savings_wallet_deposits (payment_ref) where payment_ref <> '';

-- Admin policy for savings wallet
alter table savings_settings add column if not exists wallet_enabled boolean not null default true;
alter table savings_settings add column if not exists wallet_withdraw_enabled boolean not null default false;
-- Deposited funds stay non-withdrawable until locked product matures (unless admin enables)
alter table savings_settings add column if not exists wallet_deposit_withdrawable boolean not null default false;
alter table savings_settings add column if not exists auto_credit_on_stk boolean not null default true;
alter table savings_settings add column if not exists auto_credit_on_verify boolean not null default true;

-- Link savings_deposits to wallet deposit when applicable
alter table savings_deposits add column if not exists wallet_deposit_id text not null default '';
alter table savings_deposits add column if not exists from_wallet boolean not null default false;
