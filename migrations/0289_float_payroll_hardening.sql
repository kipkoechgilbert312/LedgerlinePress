-- Float & payroll hardening.
--
-- 1) float_ledger.kind (0015) never allowed the kinds the app writes for deposits,
--    so M-Pesa, PayPal and bank credits were rejected. Widen the check.
-- 2) float_accounts.kind (0088) did not allow 'usdt', which the desk offers.
-- 3) float_topups: M-Pesa STK top-ups into a Till or Paybill float account.

do $$
declare r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'float_ledger'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table float_ledger drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table float_ledger
  add constraint float_ledger_kind_check check (kind in (
    'topup', 'adjustment', 'payout_out', 'sponsorship_in', 'claim_in', 'transfer', 'fee', 'other',
    'deposit_in', 'mpesa_c2b', 'mpesa_stk', 'paypal_in', 'bank_in'
  ));

alter table float_accounts drop constraint if exists float_accounts_kind_check;
alter table float_accounts
  add constraint float_accounts_kind_check check (kind in (
    'mpesa_till', 'mpesa_paybill', 'mpesa_phone', 'bank', 'paypal', 'usdt', 'other', 'platform_revenue'
  ));

create table if not exists float_topups (
  id text primary key,
  account_id text not null references float_accounts (id) on delete cascade,
  phone text not null default '',
  amount_cents bigint not null check (amount_cents > 0),
  checkout_request_id text not null default '',
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  mpesa_receipt text not null default '',
  result_desc text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create unique index if not exists float_topups_checkout_uidx
  on float_topups (checkout_request_id) where checkout_request_id <> '';
create index if not exists float_topups_account_idx on float_topups (account_id, created_at desc);
create index if not exists float_topups_status_idx on float_topups (status);
