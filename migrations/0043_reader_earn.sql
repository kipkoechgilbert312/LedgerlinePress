-- Reader / user earning by reading, sharing, liking, reacting
-- Verification deposit for faster approval, invite welcome bonuses
-- Idempotent: safe to re-run

-- Expand earnings kinds for reader-side rewards
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'earnings'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%kind%'
  loop
    execute format('alter table earnings drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table earnings drop constraint if exists earnings_kind_check;
alter table earnings add constraint earnings_kind_check check (kind in (
  'post', 'view', 'like', 'share', 'comment', 'referral',
  'reader_read', 'reader_share', 'reader_like', 'reader_react',
  'welcome_bonus', 'invite_bonus', 'deposit_credit'
));

-- Site settings: reader earn toggles & rates (cents)
alter table site_settings add column if not exists reader_earn_enabled boolean not null default false;
alter table site_settings add column if not exists reader_earn_read_enabled boolean not null default true;
alter table site_settings add column if not exists reader_earn_share_enabled boolean not null default true;
alter table site_settings add column if not exists reader_earn_like_enabled boolean not null default true;
alter table site_settings add column if not exists reader_earn_react_enabled boolean not null default true;
alter table site_settings add column if not exists reader_rate_read_cents int not null default 50;
alter table site_settings add column if not exists reader_rate_share_cents int not null default 100;
alter table site_settings add column if not exists reader_rate_like_cents int not null default 30;
alter table site_settings add column if not exists reader_rate_react_cents int not null default 20;
alter table site_settings add column if not exists reader_min_read_seconds int not null default 20;
alter table site_settings add column if not exists reader_min_payout_cents int not null default 50000;
alter table site_settings add column if not exists reader_show_earn_badge boolean not null default true;

-- Verification deposit (readers + authors)
alter table site_settings add column if not exists earn_verify_deposit_enabled boolean not null default true;
alter table site_settings add column if not exists earn_verify_deposit_cents int not null default 10000;
alter table site_settings add column if not exists author_verify_deposit_enabled boolean not null default true;
alter table site_settings add column if not exists author_verify_deposit_cents int not null default 20000;
alter table site_settings add column if not exists earn_verify_info text not null default
  'A small verification deposit confirms you are a real person and helps us prevent fake accounts. Depositing the amount set by admin approves your earning account automatically so you can start earning right away. If you prefer not to deposit, an admin will review your account manually — this can take longer.';
alter table site_settings add column if not exists author_verify_info text not null default
  'Authors who pay the verification deposit are approved faster because the deposit proves seriousness and reduces spam applications. Your deposit is recorded on your account. Manual review remains available if you choose not to deposit.';

-- Invite / welcome bonuses
alter table site_settings add column if not exists invite_earn_enabled boolean not null default true;
alter table site_settings add column if not exists invite_bonus_cents int not null default 5000;
alter table site_settings add column if not exists welcome_bonus_cents int not null default 3000;
alter table site_settings add column if not exists welcome_bonus_requires_activity boolean not null default true;

-- Profile fields for earning eligibility
alter table profiles add column if not exists earn_status text not null default 'pending'
  check (earn_status in ('pending', 'deposit_pending', 'approved', 'rejected', 'suspended'));
alter table profiles add column if not exists earn_approved_at timestamptz;
alter table profiles add column if not exists earn_approved_by text;
alter table profiles add column if not exists earn_deposit_paid boolean not null default false;
alter table profiles add column if not exists earn_deposit_ref text not null default '';
alter table profiles add column if not exists welcome_bonus_paid boolean not null default false;
alter table profiles add column if not exists first_activity_at timestamptz;
alter table profiles add column if not exists invite_code_used text not null default '';

-- One earn event per user per article per action (read / share / like / react)
create table if not exists reader_earn_events (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  article_id text not null references articles (id) on delete cascade,
  kind text not null check (kind in ('read', 'share', 'like', 'react')),
  amount_cents int not null default 0,
  dwell_seconds int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, article_id, kind)
);

create index if not exists reader_earn_events_user_idx on reader_earn_events (user_id, created_at desc);
create index if not exists reader_earn_events_article_idx on reader_earn_events (article_id);

-- Verification deposits (STK / manual)
create table if not exists earn_verify_deposits (
  id text primary key,
  user_id text not null references profiles (user_id) on delete cascade,
  purpose text not null default 'reader' check (purpose in ('reader', 'author')),
  amount_cents int not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'cancelled')),
  payment_ref text not null default '',
  mpesa_phone text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists earn_verify_deposits_user_idx on earn_verify_deposits (user_id, created_at desc);

-- Invite attribution (friend invites for welcome bonus)
create table if not exists user_invites (
  id text primary key,
  inviter_user_id text not null references profiles (user_id) on delete cascade,
  invite_code text not null unique,
  invitee_user_id text references profiles (user_id) on delete set null,
  status text not null default 'open' check (status in ('open', 'joined', 'rewarded')),
  inviter_bonus_cents int not null default 0,
  invitee_bonus_cents int not null default 0,
  created_at timestamptz not null default now(),
  joined_at timestamptz,
  rewarded_at timestamptz
);

create index if not exists user_invites_inviter_idx on user_invites (inviter_user_id);
create index if not exists user_invites_code_idx on user_invites (invite_code);
