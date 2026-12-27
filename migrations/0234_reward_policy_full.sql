-- Reader reward policy: comment reward, author/reader pools, ad revenue share, fraud limit,
-- and flags. Idempotent. Default values are editable in Desk -> Reader earn.
alter table site_settings add column if not exists reader_rate_comment_cents int not null default 20;
alter table site_settings add column if not exists reader_pool_share_percent int not null default 80;
alter table site_settings add column if not exists reader_ad_revenue_percent int not null default 20;
alter table site_settings add column if not exists reader_max_credits_per_hour int not null default 30;
alter table site_settings add column if not exists author_pool_funded_cents bigint not null default 0;
alter table site_settings add column if not exists author_pool_paid_cents bigint not null default 0;
create table if not exists reward_flags (
  id text primary key,
  user_id text not null,
  reason text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
