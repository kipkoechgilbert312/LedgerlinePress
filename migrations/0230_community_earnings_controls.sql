-- Community earnings controls: admin settings, held rewards, and the reporter approval reward rule. Idempotent.
create table if not exists community_earnings_settings (
  id int primary key default 1 check (id = 1),
  strike_limit int not null default 1,
  strike_window_days int not null default 30,
  held_policy text not null default 'release_when_cleared'
    check (held_policy in ('forfeit', 'release_on_overturn', 'release_when_cleared')),
  earn_views boolean not null default true,
  earn_likes boolean not null default true,
  earn_comments boolean not null default true,
  earn_shares boolean not null default true,
  earn_readership boolean not null default true,
  updated_by text,
  updated_at timestamptz not null default now()
);
insert into community_earnings_settings (id) values (1) on conflict (id) do nothing;

-- Rewards held by the community rules. Released later by policy, or forfeited. Nothing is lost silently.
create table if not exists community_reward_holds (
  id text primary key,
  post_id text not null,
  user_id text not null,
  path text not null check (path in ('open_feed', 'social')),
  kind text not null,
  amount_cents int not null,
  ref_key text not null default '',
  note text not null default '',
  reason text not null default '',
  status text not null default 'held' check (status in ('held', 'released', 'forfeited')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by text
);
create index if not exists community_reward_holds_status_idx on community_reward_holds (status, created_at);
create index if not exists community_reward_holds_post_idx on community_reward_holds (post_id, status);

-- Reporter reward for an approved reporter update. Off until an admin sets an amount and turns it on.
insert into community_reporter_reward_rules (id, reward_type, amount_cents, enabled, label)
values ('reporter-approved', 'earn_cents', 0, false, 'Reward when a reporter update is approved')
on conflict (id) do nothing;
