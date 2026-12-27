-- Phase 1: financial ledger foundation. Append-only double-entry journal, separate pools,
-- settings. Idempotent. Amounts are integer cents (KES x 100).
create table if not exists ledger_accounts (
  code text primary key,
  name text not null,
  normal_side text not null check (normal_side in ('debit', 'credit'))
);
create table if not exists ledger_journal (
  id text primary key,
  entry_type text not null,
  source text not null,
  reference text not null unique,
  description text not null default '',
  created_by text not null,
  amount_cents bigint not null check (amount_cents > 0),
  currency text not null default 'KES',
  created_at timestamptz not null default now()
);
create table if not exists ledger_lines (
  id text primary key,
  journal_id text not null references ledger_journal (id),
  account_code text not null references ledger_accounts (code),
  side text not null check (side in ('debit', 'credit')),
  amount_cents bigint not null check (amount_cents > 0)
);
create table if not exists fin_settings (key text primary key, value text not null);
insert into ledger_accounts (code, name, normal_side) values
  ('bank_cash', 'Bank and M-Pesa cash', 'debit'),
  ('reader_pool', 'Reader rewards pool', 'credit'),
  ('author_pool', 'Author rewards pool', 'credit'),
  ('operating', 'Operating costs', 'credit'),
  ('float_fund', 'Operating float', 'credit'),
  ('revenue_collected', 'Collected revenue awaiting allocation', 'credit')
on conflict (code) do nothing;
