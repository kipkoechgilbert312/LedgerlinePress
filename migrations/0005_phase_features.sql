-- Phase features: SEO visibility, fraud flags, notifications prefs, scheduled publish

alter table articles add column if not exists seo_title text not null default '';
alter table articles add column if not exists seo_description text not null default '';
alter table articles add column if not exists is_premium boolean not null default false;
alter table articles add column if not exists scheduled_at timestamptz;
alter table articles add column if not exists correction_note text not null default '';
alter table articles add column if not exists embarged boolean not null default false;

alter table earnings add column if not exists status text not null default 'available';
alter table earnings add column if not exists available_at timestamptz;
alter table earnings add column if not exists reversed_at timestamptz;
alter table earnings add column if not exists reverse_reason text not null default '';

alter table profiles add column if not exists notify_email boolean not null default true;
alter table profiles add column if not exists notify_push boolean not null default false;
alter table profiles add column if not exists dark_mode boolean not null default false;
alter table profiles add column if not exists font_scale text not null default 'md';

create table if not exists fraud_flags (
  id text primary key,
  user_id text,
  article_id text,
  flag_type text not null,
  detail text not null default '',
  status text not null default 'open',
  created_at timestamptz not null default now()
);
create index if not exists idx_fraud_flags_status on fraud_flags(status, created_at desc);

create table if not exists share_events (
  id text primary key,
  article_id text not null,
  user_id text,
  channel text not null default 'link',
  created_at timestamptz not null default now()
);
create index if not exists idx_share_events_article on share_events(article_id, created_at desc);
