-- Savings products, accounts, deposits, maturity withdrawals, referrals, T&Cs

create table if not exists savings_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  min_deposit_cents int not null default 1000, -- 10 KES default
  currency text not null default 'KES',
  how_it_works text not null default '',
  terms_html text not null default '',
  referral_enabled boolean not null default true,
  referral_percent_bps int not null default 500, -- 5.00% in basis points
  referral_only_on_first_deposit boolean not null default true,
  no_transport_fee_note text not null default 'Withdrawals at maturity have no transport or handling fees.',
  updated_at timestamptz not null default now()
);

insert into savings_settings (id, enabled, how_it_works, terms_html)
values (
  1,
  false,
  $h$How savings work

1. Choose a savings product (e.g. high yield or standard).
2. Accept the terms and open an account.
3. Deposit from M-Pesa, bank, or other methods set by the newsroom. The minimum deposit is set by the admin.
4. Your balance is locked until the product matures (for example 3 or 6 months).
5. At maturity you request a withdrawal. Interest is added as configured for that product. There is no transport fee on maturity withdrawals.
6. Refer a friend with your code. When they join and save (as configured), you may earn a referral bonus.$h$,
  $t$<p>By opening a savings account you confirm that deposits are voluntary, balances are locked until the stated maturity, early withdrawal is not available, and interest rates may change for new accounts only. Past performance does not guarantee future returns. The operator is not a licensed bank unless stated otherwise; this is a newsroom savings scheme subject to the operator''s policies.</p>$t$
)
on conflict (id) do nothing;

-- Product types: high yield, low yield, etc.
create table if not exists savings_products (
  id text primary key,
  slug text not null unique,
  name text not null,
  summary text not null default '',
  description text not null default '',
  lock_months int not null default 3 check (lock_months >= 1 and lock_months <= 120),
  interest_apr_bps int not null default 0, -- annual rate in basis points (1200 = 12%)
  interest_type text not null default 'simple' check (interest_type in ('simple', 'none')),
  min_deposit_cents int not null default 0, -- 0 = use global min
  max_deposit_cents int not null default 0, -- 0 = unlimited
  currency text not null default 'KES',
  active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists savings_accounts (
  id text primary key,
  user_id text not null,
  product_id text not null references savings_products(id),
  status text not null default 'active'
    check (status in ('active', 'matured', 'closed', 'pending_withdrawal')),
  principal_cents bigint not null default 0,
  interest_accrued_cents bigint not null default 0,
  currency text not null default 'KES',
  opened_at timestamptz not null default now(),
  matures_at timestamptz not null,
  terms_accepted_at timestamptz,
  terms_version text not null default '1',
  referral_code text not null default '',
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists savings_accounts_user_idx on savings_accounts (user_id, status);
create index if not exists savings_accounts_matures_idx on savings_accounts (matures_at) where status = 'active';

create table if not exists savings_deposits (
  id text primary key,
  account_id text not null references savings_accounts(id),
  user_id text not null,
  amount_cents bigint not null check (amount_cents > 0),
  currency text not null default 'KES',
  method text not null default 'mpesa', -- mpesa | bank | paypal | other
  payment_ref text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'failed', 'cancelled')),
  note text not null default '',
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (payment_ref) -- when non-empty; empty refs allowed multiple via app logic
);

create index if not exists savings_deposits_account_idx on savings_deposits (account_id, created_at desc);
create index if not exists savings_deposits_user_idx on savings_deposits (user_id, created_at desc);

create table if not exists savings_withdrawals (
  id text primary key,
  account_id text not null references savings_accounts(id),
  user_id text not null,
  principal_cents bigint not null default 0,
  interest_cents bigint not null default 0,
  total_cents bigint not null default 0,
  currency text not null default 'KES',
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'paid', 'rejected', 'cancelled')),
  destination text not null default '', -- snapshot of payout details
  admin_note text not null default '',
  requested_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists savings_withdrawals_status_idx on savings_withdrawals (status, requested_at desc);

create table if not exists savings_referrals (
  id text primary key,
  referrer_user_id text not null,
  referee_user_id text not null,
  referee_account_id text,
  bonus_cents bigint not null default 0,
  percent_bps int not null default 0,
  status text not null default 'pending'
    check (status in ('pending', 'earned', 'paid', 'cancelled')),
  deposit_id text,
  created_at timestamptz not null default now(),
  unique (referrer_user_id, referee_user_id)
);

create index if not exists savings_referrals_referrer_idx on savings_referrals (referrer_user_id);

-- Seed example products (inactive until admin enables savings)
insert into savings_products (id, slug, name, summary, description, lock_months, interest_apr_bps, min_deposit_cents, sort_order, active)
values
  ('sav-high-yield', 'high-yield', 'High yield', 'Longer lock, higher interest', 'Funds are locked for the full term. Interest is calculated simply on principal at maturity.', 6, 1200, 0, 10, true),
  ('sav-standard', 'standard', 'Standard saver', 'Balanced term and rate', 'A middle option for regular savers.', 3, 800, 0, 20, true),
  ('sav-flex-low', 'steady', 'Steady', 'Lower rate, shorter commitment', 'Lower yield with a shorter lock period.', 3, 400, 0, 30, true)
on conflict (id) do nothing;
