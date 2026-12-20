-- Allow employer (and other product pathway roles) on profiles.role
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
  'career_adviser', 'football_analyst', 'columnist', 'specialist',
  'recipe_chef',
  'employer',
  'community_reporter', 'hope_contributor', 'heartbridge'
));

alter table profiles add column if not exists employer_verified_at timestamptz;
alter table profiles add column if not exists employer_verified_by text not null default '';
alter table profiles add column if not exists email_verified_at timestamptz;

-- Invites may also create employer accounts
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
  'career_adviser', 'football_analyst', 'columnist', 'specialist', 'recipe_chef', 'employer'
));
