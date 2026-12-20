-- KRA tax settings, tax invoices, email receipts

alter table site_settings add column if not exists tax_enabled boolean not null default true;
alter table site_settings add column if not exists tax_vat_rate_bps int not null default 1600; -- 16.00%
alter table site_settings add column if not exists tax_prices_include_vat boolean not null default true;
alter table site_settings add column if not exists kra_pin text not null default '';
alter table site_settings add column if not exists kra_vat_number text not null default '';
alter table site_settings add column if not exists company_legal_name text not null default '';
alter table site_settings add column if not exists company_address text not null default '';
alter table site_settings add column if not exists company_logo_url text not null default '';
alter table site_settings add column if not exists company_stamp_url text not null default '';
alter table site_settings add column if not exists receipt_email_enabled boolean not null default true;
alter table site_settings add column if not exists etims_enabled boolean not null default false;
alter table site_settings add column if not exists etims_auto_submit boolean not null default false;
alter table site_settings add column if not exists etims_api_base text not null default 'https://etims-api-sbx.kra.go.ke';
alter table site_settings add column if not exists etims_username text not null default '';
alter table site_settings add column if not exists etims_password text not null default '';
alter table site_settings add column if not exists etims_branch_id text not null default '00';
alter table site_settings add column if not exists etims_device_serial text not null default '';

create table if not exists tax_invoices (
  id text primary key,
  invoice_no text not null unique,
  order_id text,
  kind text not null default 'service' check (kind in ('service', 'premium', 'ad', 'other')),
  buyer_name text not null default '',
  buyer_email text not null default '',
  buyer_pin text not null default '',
  description text not null default '',
  currency text not null default 'KES',
  net_cents bigint not null default 0,
  vat_cents bigint not null default 0,
  gross_cents bigint not null default 0,
  vat_rate_bps int not null default 1600,
  status text not null default 'issued' check (status in ('draft', 'issued', 'emailed', 'etims_pending', 'etims_submitted', 'etims_failed')),
  etims_cu_invoice text not null default '',
  etims_qr text not null default '',
  etims_payload jsonb,
  etims_response jsonb,
  receipt_html text not null default '',
  emailed_at timestamptz,
  etims_submitted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists tax_invoices_order_idx on tax_invoices (order_id);
create index if not exists tax_invoices_status_idx on tax_invoices (status, created_at desc);

-- sequential invoice counter
create table if not exists tax_invoice_seq (
  id int primary key default 1 check (id = 1),
  next_no bigint not null default 1
);
insert into tax_invoice_seq (id, next_no) values (1, 1) on conflict (id) do nothing;
