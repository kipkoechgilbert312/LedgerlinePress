-- Account pathway copy (admin-managed). Rows are seeded by the app on first use
-- (src/lib/news/account-pathways.server.ts). Idempotent.
create table if not exists account_pathways (
  key text primary key,
  title text not null default '',
  kicker text not null default '',
  heading text not null default '',
  blurb text not null default '',
  benefits text not null default '',
  earn_note text not null default '',
  login_subtitle text not null default '',
  dashboard_label text not null default '',
  ready_message text not null default '',
  icon text not null default '',
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
