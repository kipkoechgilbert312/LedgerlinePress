-- Withholding tax on creator/reader earnings + batch payout tracking
alter table site_settings add column if not exists earnings_tax_enabled boolean not null default false;
alter table site_settings add column if not exists earnings_tax_rate_bps int not null default 500;
alter table site_settings add column if not exists earnings_tax_label text not null default 'Withholding tax';
alter table site_settings add column if not exists earnings_tax_country text not null default 'KE';
alter table site_settings add column if not exists earnings_tax_note text not null default 'Deducted under applicable tax rules before payout.';

alter table payouts add column if not exists gross_cents int;
alter table payouts add column if not exists tax_cents int not null default 0;
alter table payouts add column if not exists tax_rate_bps int not null default 0;
alter table payouts add column if not exists net_cents int;
alter table payouts add column if not exists batch_id text;
alter table payouts add column if not exists failure_reason text not null default '';
alter table payouts add column if not exists reversed_at timestamptz;

create table if not exists payout_batches (
  id text primary key,
  created_by text not null,
  status text not null default 'processing' check (status in ('processing', 'completed', 'partial', 'failed')),
  total_users int not null default 0,
  paid_users int not null default 0,
  failed_users int not null default 0,
  gross_cents int not null default 0,
  tax_cents int not null default 0,
  net_cents int not null default 0,
  detail text not null default '',
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists payouts_batch_idx on payouts (batch_id);
create index if not exists payouts_status_idx on payouts (status);
