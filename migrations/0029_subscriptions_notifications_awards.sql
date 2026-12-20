-- Topic email subscriptions, favorites, notifications, per-post awards, messaging

alter table site_settings add column if not exists email_topics_json text not null default
  '[{"id":"football","label":"Football updates"},{"id":"politics","label":"Politics"},{"id":"business","label":"Business"},{"id":"tech","label":"Technology"},{"id":"health","label":"Health"},{"id":"general","label":"General news"}]';
alter table site_settings add column if not exists award_per_approved_post boolean not null default false;
alter table site_settings add column if not exists award_per_post_cents int not null default 0;
alter table site_settings add column if not exists award_notify_author boolean not null default true;
alter table site_settings add column if not exists admin_message_email boolean not null default true;
alter table site_settings add column if not exists author_message_email boolean not null default true;

create table if not exists email_subscriptions (
  user_id text not null,
  topic_id text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table if not exists post_favorites (
  user_id text not null,
  article_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, article_id)
);
create index if not exists post_favorites_article_idx on post_favorites (article_id);

create table if not exists notifications (
  id text primary key,
  user_id text not null,
  kind text not null default 'info',
  -- approval | rejection | award | follow | favorite | system | message | admin
  title text not null default '',
  body text not null default '',
  href text not null default '',
  read_at timestamptz,
  meta jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications (user_id, created_at desc);

create table if not exists dashboard_messages (
  id text primary key,
  from_user_id text not null default '',
  to_user_id text not null default '', -- empty = broadcast to authors; 'admin' = admin inbox
  audience text not null default 'user', -- user | authors | admin
  subject text not null default '',
  body text not null default '',
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists dashboard_messages_to_idx on dashboard_messages (to_user_id, created_at desc);

create table if not exists author_awards (
  id text primary key,
  user_id text not null,
  article_id text not null default '',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  reason text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);
