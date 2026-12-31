alter table house_ads add column if not exists payment_ref text not null default '';
alter table house_ads add column if not exists paid_at timestamptz;
create table if not exists ad_audit (
  id bigserial primary key,
  ad_id text not null,
  actor_id text not null,
  action text not null,
  created_at timestamptz not null default now()
);
