-- Platform revenue: auto-deposit fees/tax to admin accounts; admin withdraw anytime

-- Which float account receives platform fees (default created below)
alter table site_settings add column if not exists platform_revenue_account_id text not null default 'float-platform-revenue';
alter table site_settings add column if not exists platform_auto_deposit_enabled boolean not null default true;

-- Admin payout destinations for withdrawing platform revenue
create table if not exists platform_payout_destinations (
  id text primary key,
  kind text not null, -- mpesa_till | mpesa_paybill | mpesa_phone | bank | paypal | usdt | other
  label text not null default '',
  identifier text not null default '', -- till, paybill, phone, account number, email
  account_name text not null default '',
  bank_name text not null default '',
  extra text not null default '',
  is_default boolean not null default false,
  active boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists platform_withdrawals (
  id text primary key,
  amount_cents int not null,
  destination_id text not null default '',
  destination_snapshot text not null default '', -- JSON of destination at time of withdraw
  status text not null default 'completed', -- pending | completed | cancelled
  note text not null default '',
  actor_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists platform_withdrawals_created_idx on platform_withdrawals (created_at desc);

-- Allow the dedicated platform revenue account type.
alter table float_accounts
  drop constraint if exists float_accounts_kind_check;

alter table float_accounts
  add constraint float_accounts_kind_check
  check (kind in (
    'mpesa_till', 'mpesa_paybill', 'mpesa_phone',
    'bank', 'paypal', 'other', 'platform_revenue'
  ));

-- Ensure platform revenue float account exists
insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order, active)
values (
  'float-platform-revenue',
  'platform_revenue',
  'Platform revenue (fees & tax)',
  'system',
  'KES',
  0,
  0,
  0,
  true
)
on conflict (id) do update set
  label = excluded.label,
  kind = excluded.kind,
  active = true;
