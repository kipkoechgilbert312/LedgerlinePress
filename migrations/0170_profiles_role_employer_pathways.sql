-- Ensure profiles.role accepts employer and product pathway roles (idempotent).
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
exception when others then null;
end $$;

alter table profiles drop constraint if exists profiles_role_check;

alter table profiles add constraint profiles_role_check check (
  role in (
    'subscriber', 'author', 'editor', 'admin', 'super_admin',
    'accountant', 'support', 'technical', 'marketer',
    'career_adviser', 'football_analyst', 'columnist', 'specialist',
    'recipe_chef', 'employer',
    'community_reporter', 'hope_contributor', 'heartbridge',
    'soko_seller', 'open_feed', 'savings', 'seeker', 'business'
  )
);

alter table profiles add column if not exists job_role text not null default '';
alter table profiles add column if not exists account_type text not null default '';
alter table profiles add column if not exists company_name text not null default '';
