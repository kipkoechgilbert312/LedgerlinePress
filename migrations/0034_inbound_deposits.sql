-- Idempotent inbound deposits (M-Pesa C2B, STK, PayPal, bank claims) → float ledger
create table if not exists inbound_deposits (
  id text primary key,
  source text not null, -- mpesa_c2b | mpesa_stk | paypal | bank_claim | manual
  external_ref text not null, -- TransID, receipt, PayPal capture id, claim id
  account_id text not null references float_accounts(id),
  amount_cents bigint not null,
  currency text not null default 'KES',
  payer text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (source, external_ref)
);

create index if not exists inbound_deposits_created_idx on inbound_deposits (created_at desc);
create index if not exists inbound_deposits_account_idx on inbound_deposits (account_id, created_at desc);
