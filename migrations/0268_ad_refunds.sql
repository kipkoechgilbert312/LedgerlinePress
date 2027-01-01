create table if not exists ad_refunds (
  id text primary key,
  ad_id text not null,
  user_id text not null,
  reason text not null,
  status text not null default 'requested', -- requested | refunded | rejected
  amount_cents int not null default 0,
  reference text not null default '',
  note text not null default '',
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by text not null default ''
);
-- one open or completed refund per campaign
create unique index if not exists ad_refunds_one on ad_refunds (ad_id) where status <> 'rejected';
