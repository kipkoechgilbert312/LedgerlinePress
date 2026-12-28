create table if not exists seo_partners (
  id serial primary key,
  name text not null,
  email text not null default '',
  status text not null default 'to contact',
  notes text not null default ''
);
create table if not exists seo_research (
  id serial primary key,
  title text not null,
  body text not null default ''
);
