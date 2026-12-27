-- Reader reward pool, daily budget and inviter share. Idempotent.
alter table site_settings add column if not exists reader_inviter_share_percent int not null default 10;
alter table site_settings add column if not exists reader_daily_budget_cents int not null default 0;
alter table site_settings add column if not exists reader_pool_funded_cents bigint not null default 0;
alter table site_settings add column if not exists reader_pool_paid_cents bigint not null default 0;
update site_settings set welcome_bonus_cents = 10000 where id = 1 and welcome_bonus_cents = 0;
create table if not exists reward_pool_ledger (
  id text primary key,
  kind text not null,
  amount_cents bigint not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
