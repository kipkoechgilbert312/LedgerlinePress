-- Article sources, author topic caps, editor modes

alter table site_settings add column if not exists sources_enabled boolean not null default true;
alter table site_settings add column if not exists max_author_topics int not null default 4;
alter table site_settings add column if not exists topic_edit_days int not null default 30;
alter table site_settings add column if not exists allowed_categories text not null default '[]';
  -- empty = all categories allowed
alter table site_settings add column if not exists enabled_editors text not null default '["markdown","richtext","block"]';
alter table site_settings add column if not exists default_editor text not null default 'markdown';
alter table site_settings add column if not exists tags_enabled boolean not null default true;

alter table articles add column if not exists sources jsonb not null default '[]';
  -- [{ "label": "Citizen Digital", "url": "https://..." }]
alter table articles add column if not exists editor_type text not null default 'markdown';
alter table articles add column if not exists tags jsonb not null default '[]';

alter table profiles add column if not exists author_topics jsonb not null default '[]';
alter table profiles add column if not exists author_topics_updated_at timestamptz;
alter table profiles add column if not exists preferred_editor text not null default '';
