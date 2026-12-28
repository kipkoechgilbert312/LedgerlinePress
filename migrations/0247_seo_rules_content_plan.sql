create table if not exists seo_page_rules (
  path text primary key,
  title text not null default '',
  description text not null default '',
  noindex boolean not null default false
);
create table if not exists seo_content_plan (
  id serial primary key,
  topic text not null,
  title text not null,
  due date,
  done boolean not null default false
);
