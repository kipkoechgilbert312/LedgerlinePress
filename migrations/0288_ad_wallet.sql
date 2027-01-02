create table if not exists ad_wallets (user_id text primary key, balance_cents bigint not null default 0 check (balance_cents >= 0), updated_at timestamptz not null default now());
create table if not exists ad_wallet_ledger (ref text primary key, user_id text not null, amount_cents bigint not null, note text not null default '', created_at timestamptz not null default now());
