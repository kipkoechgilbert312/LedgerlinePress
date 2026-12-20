-- Admin: ban hosts from LIVE, min followers to go live
-- Viewers: earn live points; redeem points as cash (wallet)

alter table profiles add column if not exists live_banned boolean not null default false;
alter table profiles add column if not exists live_ban_reason text not null default '';
alter table profiles add column if not exists live_banned_at timestamptz;
alter table profiles add column if not exists live_banned_by text not null default '';

-- Site rules for who may host a live
alter table site_settings add column if not exists live_hosting_enabled boolean not null default true;
alter table site_settings add column if not exists live_min_followers int not null default 0;
alter table site_settings add column if not exists live_require_verified boolean not null default false;

-- Viewer earn rates (points) + cash redeem
alter table site_settings add column if not exists live_viewer_earn_enabled boolean not null default true;
alter table site_settings add column if not exists live_viewer_points_like int not null default 1;
alter table site_settings add column if not exists live_viewer_points_comment int not null default 2;
alter table site_settings add column if not exists live_viewer_points_share int not null default 3;
alter table site_settings add column if not exists live_viewer_points_watch int not null default 1; -- per watch tick
alter table site_settings add column if not exists live_viewer_points_gift_bonus int not null default 1; -- when sending a gift
alter table site_settings add column if not exists live_points_to_cents int not null default 1; -- 1 point → N cents on redeem
alter table site_settings add column if not exists live_redeem_min_points int not null default 100;
alter table site_settings add column if not exists live_redeem_enabled boolean not null default true;

-- Ledger of viewer point awards (anti-farm)
create table if not exists live_viewer_point_events (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  post_id text not null default '',
  kind text not null, -- watch | like | comment | share | gift_bonus | admin_adjust
  points int not null,
  ref_key text not null,
  created_at timestamptz not null default now(),
  unique (ref_key)
);
create index if not exists live_viewer_point_events_user_idx
  on live_viewer_point_events (user_id, created_at desc);

-- Redeem requests (points → cash wallet)
create table if not exists live_point_redeems (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  points int not null,
  cents int not null,
  status text not null default 'completed', -- completed | pending | rejected
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists live_point_redeems_user_idx on live_point_redeems (user_id, created_at desc);
