-- Story topics and editorial listing links. Additive and idempotent.
-- Uses the existing tags (catalogue) and article_tags (links) tables.

-- Sync one article's free-text tag list (JSON array in articles.tags) into
-- tags + article_tags. Malformed input leaves existing links unchanged.
create or replace function ll_sync_article_tags(p_article_id text, p_tags text) returns void
language plpgsql as $$
declare
  raw_tag text;
  t_slug text;
  t_name text;
  keep text[] := '{}';
begin
  if p_article_id is null then return; end if;
  if p_tags is null or p_tags !~ '^\s*\[' then
    delete from article_tags where article_id = p_article_id;
    return;
  end if;
  begin
    for raw_tag in select jsonb_array_elements_text(p_tags::jsonb) loop
      t_name := left(btrim(raw_tag), 60);
      t_slug := left(btrim(regexp_replace(lower(btrim(raw_tag)), '[^a-z0-9]+', '-', 'g'), '-'), 40);
      if t_slug = '' then continue; end if;
      insert into tags (id, slug, name) values (md5(t_slug), t_slug, t_name)
        on conflict (slug) do nothing;
      keep := array_append(keep, t_slug);
    end loop;
  exception when others then
    return;
  end;
  delete from article_tags at
    using tags t
    where at.article_id = p_article_id and t.id = at.tag_id and not (t.slug = any(keep));
  insert into article_tags (article_id, tag_id)
    select p_article_id, t.id from tags t where t.slug = any(keep)
    on conflict do nothing;
end $$;

create or replace function ll_articles_sync_tags() returns trigger
language plpgsql as $$
begin
  perform ll_sync_article_tags(NEW.id, NEW.tags);
  return NEW;
end $$;

drop trigger if exists articles_sync_tags on articles;
create trigger articles_sync_tags
  after insert or update of tags on articles
  for each row execute function ll_articles_sync_tags();

-- Backfill existing stories.
do $$
declare r record;
begin
  for r in select id, tags from articles loop
    perform ll_sync_article_tags(r.id, r.tags);
  end loop;
end $$;

-- Editorial listing links: a story can point to a public event, job or business.
-- Targets are validated when saved, and re-checked when shown.
create table if not exists article_related_listings (
  article_id text not null,
  target_type text not null check (target_type in ('event', 'job', 'business')),
  target_id text not null,
  label text not null default '',
  sort_order int not null default 100,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  primary key (article_id, target_type, target_id)
);
create index if not exists article_related_listings_article_idx
  on article_related_listings (article_id, sort_order);
