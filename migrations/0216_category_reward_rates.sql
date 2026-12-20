-- Category-specific reward rates. Default 10000 bps (1.0x), so nothing changes until an admin sets a rate.
create table if not exists category_reward_rates (
  category text primary key,
  multiplier_bps int not null default 10000 check (multiplier_bps between 0 and 50000),
  enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
