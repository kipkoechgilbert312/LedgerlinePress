-- Live engagement: likes, comments, shares earn for host at admin rates;
-- shares also create feed-visible reshare posts so more people see the live.

-- Optional live-specific rates (fall back to social_rate_* when 0 / null)
alter table site_settings add column if not exists live_rate_like_cents int not null default 0;
alter table site_settings add column if not exists live_rate_comment_cents int not null default 0;
alter table site_settings add column if not exists live_rate_share_cents int not null default 0;
alter table site_settings add column if not exists live_rate_view_cents int not null default 0;
alter table site_settings add column if not exists live_earn_enabled boolean not null default true;

-- Track live viewer engagement awards (unique per viewer per session day)
create table if not exists social_live_engagement (
  post_id text not null,
  user_id text not null,
  kind text not null, -- like | comment | share | view
  ref_key text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, kind, ref_key)
);

create index if not exists social_live_engagement_post_idx
  on social_live_engagement (post_id, created_at desc);

-- Ensure earnings kinds include live-specific labels (idempotent)
do $$
declare
  r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'earnings'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table earnings drop constraint if exists %I', r.conname);
  end loop;
exception when others then null;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'social_view', 'social_like', 'social_comment', 'social_share', 'social_engagement_unit',
  'live_view', 'live_like', 'live_comment', 'live_share'
));
