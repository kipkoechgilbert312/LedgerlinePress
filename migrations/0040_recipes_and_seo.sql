-- Recipe post format + recipe_chef role + SEO helpers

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
  'recipe_chef'
));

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
  'career_adviser', 'football_analyst', 'columnist', 'specialist', 'recipe_chef'
));

-- Article format: article (default) | recipe
alter table articles add column if not exists post_format text not null default 'article';
alter table articles add column if not exists recipe_json jsonb not null default '{}';

-- SEO site fields
alter table site_settings add column if not exists google_site_verification text not null default '';
alter table site_settings add column if not exists bing_site_verification text not null default '';
alter table site_settings add column if not exists organization_same_as text not null default '[]'; -- JSON array of social profile URLs
alter table site_settings add column if not exists default_og_image text not null default '/og.jpg';
