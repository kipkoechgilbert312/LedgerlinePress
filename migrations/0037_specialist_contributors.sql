-- Specialist contributors: career advisers, football analysts, columnists, etc.
-- Admin assigns role, category allowlist, allowed editors, review mode, earnings on/off.

do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'profiles'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table profiles drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in (
  'subscriber', 'author', 'editor', 'admin', 'super_admin',
  'accountant', 'support', 'technical', 'marketer',
  'career_adviser', 'football_analyst', 'columnist', 'specialist'
));

-- Categories this contributor may publish in (JSON array of slugs). Empty = all site categories.
alter table profiles add column if not exists category_allowlist jsonb not null default '[]';

-- Editor types they may use: markdown | richtext | block
alter table profiles add column if not exists allowed_editors jsonb not null default '["markdown","richtext","block"]';

-- How their submissions are reviewed:
-- queue  = normal newsroom queue (editors/admins)
-- editor = prefer editor review
-- admin  = only admin can approve
-- auto   = publish when quality gates pass (same as high auto-approve path)
alter table profiles add column if not exists review_mode text not null default 'queue';

-- When published, eligible for home/front feeds (monetization still follows rates + earnings_disabled)
alter table profiles add column if not exists can_appear_front boolean not null default true;

-- Optional specialty label shown on desk
alter table profiles add column if not exists specialty_label text not null default '';

-- Invites for specialist roles
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'invites'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table invites drop constraint if exists %I', r.conname);
  end loop;
exception when undefined_table then null;
end $$;

alter table invites drop constraint if exists invites_role_check;
alter table invites add constraint invites_role_check check (role in (
  'author', 'editor', 'admin', 'super_admin', 'accountant', 'support', 'technical', 'marketer',
  'career_adviser', 'football_analyst', 'columnist', 'specialist'
));
