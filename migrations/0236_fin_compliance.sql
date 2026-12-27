-- Compliance confirmations for Kenyan tax, payout and advertising obligations. Idempotent.
create table if not exists fin_compliance (
  area text primary key,
  status text not null default 'unconfirmed' check (status in ('unconfirmed', 'confirmed')),
  basis text not null default '',
  advisor_reference text not null default '',
  notes text not null default '',
  confirmed_by text not null default '',
  confirmed_name text not null default '',
  confirmed_at timestamptz
);
insert into fin_compliance (area) values ('tax'), ('payout'), ('advertising') on conflict (area) do nothing;
