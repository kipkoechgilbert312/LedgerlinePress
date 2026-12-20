-- Platform commission + tax on gifts and earnings (admin configurable, can disable)

alter table site_settings add column if not exists platform_fee_enabled boolean not null default true;
alter table site_settings add column if not exists platform_fee_gift_bps int not null default 1000; -- 10% of gift price
alter table site_settings add column if not exists platform_fee_earnings_bps int not null default 1000; -- 10% of earnings
alter table site_settings add column if not exists platform_fee_label text not null default 'Platform fee';

alter table site_settings add column if not exists earnings_tax_enabled boolean not null default false;
alter table site_settings add column if not exists earnings_tax_rate_bps int not null default 500; -- 5%
alter table site_settings add column if not exists earnings_tax_label text not null default 'Tax';
alter table site_settings add column if not exists tax_on_gifts_enabled boolean not null default false;
alter table site_settings add column if not exists tax_on_gifts_bps int not null default 500;

-- Ledger of platform take + tax
create table if not exists platform_revenue_ledger (
  id text primary key,
  source_type text not null, -- gift | social_earn | live_earn | reader_earn | other
  source_id text not null default '',
  user_id text not null default '', -- creator who earned (before fee)
  gross_cents int not null default 0,
  fee_cents int not null default 0,
  tax_cents int not null default 0,
  net_cents int not null default 0,
  fee_bps int not null default 0,
  tax_bps int not null default 0,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists platform_revenue_ledger_created_idx
  on platform_revenue_ledger (created_at desc);
create index if not exists platform_revenue_ledger_source_idx
  on platform_revenue_ledger (source_type, source_id);

-- Track fee/tax on gift rows
alter table live_gifts_sent add column if not exists gross_cents int not null default 0;
alter table live_gifts_sent add column if not exists platform_fee_cents int not null default 0;
alter table live_gifts_sent add column if not exists tax_cents int not null default 0;
alter table live_gifts_sent add column if not exists net_cents int not null default 0;

alter table live_gift_orders add column if not exists platform_fee_cents int not null default 0;
alter table live_gift_orders add column if not exists tax_cents int not null default 0;
alter table live_gift_orders add column if not exists net_to_creator_cents int not null default 0;
