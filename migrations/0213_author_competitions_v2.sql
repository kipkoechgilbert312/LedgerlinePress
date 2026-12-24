-- LedgerlinePress Author Competitions (v2)
-- Prize payouts are a separate author-reward expense (kind competition_prize), not ad revenue.

create table if not exists competitions (
  id text primary key,
  title text not null,
  description text not null default '',
  topic text not null default '',
  category text not null default '',
  featured_image text not null default '',
  reward_cents int not null default 0,
  currency text not null default 'KES',
  max_winners int not null default 3,
  status text not null default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  visible_to_authors boolean not null default false,
  created_by text,
  created_at timestamptz not null default now()
);

alter table competitions add column if not exists category text not null default '';
alter table competitions add column if not exists featured_image text not null default '';
alter table competitions add column if not exists engagement_metric text not null default 'combined';
alter table competitions add column if not exists engagement_weights jsonb not null default '{}'::jsonb;
alter table competitions add column if not exists prize_distribution jsonb not null default '[]'::jsonb;
alter table competitions add column if not exists min_views int not null default 0;
alter table competitions add column if not exists min_engagement int not null default 0;
alter table competitions add column if not exists max_participants int not null default 0;
alter table competitions add column if not exists require_images int not null default 2;
alter table competitions add column if not exists format_type text not null default 'general';
alter table competitions add column if not exists rules_md text not null default '';
alter table competitions add column if not exists updated_at timestamptz not null default now();

create table if not exists competition_entries (
  id text primary key,
  competition_id text not null references competitions(id) on delete cascade,
  article_id text not null,
  user_id text not null,
  rank int,
  reward_cents int not null default 0,
  score numeric not null default 0,
  status text not null default 'submitted',
  disqualified boolean not null default false,
  dispute_note text not null default '',
  created_at timestamptz not null default now(),
  unique (competition_id, article_id),
  unique (competition_id, user_id)
);

alter table competition_entries add column if not exists score numeric not null default 0;
alter table competition_entries add column if not exists status text not null default 'submitted';
alter table competition_entries add column if not exists disqualified boolean not null default false;
alter table competition_entries add column if not exists dispute_note text not null default '';

create table if not exists competition_audit_log (
  id text primary key,
  competition_id text,
  actor_id text,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists competition_entries_comp_idx on competition_entries (competition_id);
create index if not exists competition_entries_user_idx on competition_entries (user_id);
