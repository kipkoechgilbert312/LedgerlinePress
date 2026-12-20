-- Complete premium subscription purchase flow
-- Adds annual price, ensures tables/columns, enables STK for premium

alter table site_settings
  add column if not exists premium_annual_cents int not null default 800000;

alter table profiles
  add column if not exists is_premium boolean not null default false;
alter table profiles
  add column if not exists premium_until timestamptz;

create table if not exists premium_subscriptions (
  id text primary key,
  user_id text not null,
  plan text not null default 'month',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'active',
  payment_ref text not null default '',
  payment_method text not null default '',
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists premium_subs_user_idx on premium_subscriptions (user_id, status, ends_at desc);

create table if not exists premium_orders (
  id text primary key,
  user_id text not null,
  plan_id text not null default 'monthly',
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists premium_orders_user_idx on premium_orders (user_id, status);

-- Enable STK for premium feature
create table if not exists feature_stk_enabled (
  feature_key text primary key,
  enabled boolean not null default false,
  label text not null default '',
  min_cents int not null default 100
);

insert into feature_stk_enabled (feature_key, enabled, label, min_cents)
values ('premium', true, 'Premium subscription', 100)
on conflict (feature_key) do update set enabled = true, label = excluded.label;

insert into feature_payment_methods (feature_key, method_code, method, enabled) values
  ('premium','mpesa','mpesa_stk',true),
  ('premium','wallet','wallet',true),
  ('premium','paypal','paypal',true)
on conflict do nothing;

-- Ensure enable_premium defaults on for sites that never set it
update site_settings set enable_premium = true where id = 1 and enable_premium is null;
