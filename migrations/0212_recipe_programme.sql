-- Recipes for authors: admin switch and listing index. Additive and idempotent.
alter table site_settings add column if not exists recipes_for_authors_enabled boolean not null default false;

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'articles' and column_name = 'post_format') then
    create index if not exists articles_recipe_listing_idx on articles (post_format, status, published_at);
  end if;
end $$;
