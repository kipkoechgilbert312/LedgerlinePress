create table if not exists ad_payments (
  id text primary key,
  ad_id text not null,
  user_id text not null,
  method text not null,
  amount_cents int not null,
  reference text not null default '',
  checkout_request_id text not null default '',
  status text not null default 'pending', -- pending | paid | failed
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists ad_payments_checkout on ad_payments (checkout_request_id);
