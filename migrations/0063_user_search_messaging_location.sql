-- User search, staff messaging labels, site location/map

alter table site_settings add column if not exists contact_map_embed_url text not null default '';
alter table site_settings add column if not exists contact_map_lat text not null default '';
alter table site_settings add column if not exists contact_map_lng text not null default '';
alter table site_settings add column if not exists contact_hours text not null default '';
alter table site_settings add column if not exists public_user_search_enabled boolean not null default false;

-- Ensure profiles have ban fields
alter table profiles add column if not exists banned boolean not null default false;
alter table profiles add column if not exists ban_reason text not null default '';
alter table profiles add column if not exists banned_at timestamptz;
alter table profiles add column if not exists public_email text not null default ''; -- staff public email for outbound labels

-- Admin broadcast / direct messages log
create table if not exists admin_outbound_messages (
  id text primary key default gen_random_uuid()::text,
  sender_id text not null default '',
  sender_label text not null default 'LedgerlinePress',
  sender_email text not null default '',
  audience text not null default 'one', -- one | all | authors | employers | editors | subscribers | feed_users | staff
  target_user_id text not null default '',
  subject text not null default '',
  body text not null,
  channel text not null default 'in_app', -- in_app | email
  created_at timestamptz not null default now()
);
create index if not exists admin_outbound_created_idx on admin_outbound_messages (created_at desc);
