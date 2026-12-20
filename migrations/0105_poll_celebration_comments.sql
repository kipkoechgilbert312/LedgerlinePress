-- ============================================================
-- 0105 Site-wide poll celebration + delayed public results + comments
-- ============================================================

-- When voting ends: announce winner site-wide with flowers.
-- Results stay paywalled on dashboard until public_results_at (default +1 day).
alter table election_polls add column if not exists public_results_at timestamptz;
alter table election_polls add column if not exists public_results_delay_hours int not null default 24;
alter table election_polls add column if not exists sitewide_celebration boolean not null default true;
alter table election_polls add column if not exists comments_enabled boolean not null default true;
alter table election_polls add column if not exists ads_enabled boolean not null default true;

-- Backfill public_results_at for already-closed polls (winner + 24h)
update election_polls
set public_results_at = coalesce(
  public_results_at,
  winner_announced_at + (coalesce(public_results_delay_hours, 24) || ' hours')::interval
)
where status = 'closed' and winner_announced_at is not null and public_results_at is null;

-- Comments + replies
create table if not exists election_poll_comments (
  id text primary key default gen_random_uuid()::text,
  poll_id text not null references election_polls(id) on delete cascade,
  parent_id text not null default '', -- empty = top-level; else reply to comment id
  user_id text not null,
  author_name text not null default '',
  author_handle text not null default '',
  body text not null,
  status text not null default 'visible', -- visible | hidden | deleted
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists election_poll_comments_poll_idx
  on election_poll_comments (poll_id, created_at desc);
create index if not exists election_poll_comments_parent_idx
  on election_poll_comments (poll_id, parent_id);

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('polls', true, 'Polls list'),
  ('poll_detail', true, 'Poll detail'),
  ('poll_celebration', true, 'Poll celebration overlay')
on conflict (page_key) do update set ads_enabled = true;
