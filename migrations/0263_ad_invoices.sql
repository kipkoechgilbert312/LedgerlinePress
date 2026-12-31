create table if not exists ad_invoices (
  number bigserial primary key,
  ad_id text not null unique,
  user_id text not null,
  business_name text not null default '',
  contact_email text not null default '',
  description text not null default '',
  amount_cents int not null,
  issued_at timestamptz not null default now(),
  paid_at timestamptz,
  payment_ref text not null default ''
);
