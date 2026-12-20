-- Editorial sections, collections membership, article editorial metadata
-- Additive / idempotent

create table if not exists editorial_sections (
  id text primary key,
  slug text not null unique,
  title text not null,
  description text not null default '',
  group_key text not null default 'editorial', -- editorial | popularity | breaking | investigative | human | business | multimedia | collections | community
  selection_mode text not null default 'manual', -- manual | popularity | trending | engagement | freshness | editorial | hybrid
  layout text not null default 'grid', -- lead | grid | list | compact | multimedia | spotlight
  max_items int not null default 6,
  sort_order int not null default 100,
  homepage_visible boolean not null default false,
  enabled boolean not null default true,
  archived boolean not null default false,
  allow_duplicates boolean not null default false,
  seo_title text not null default '',
  seo_description text not null default '',
  visible_from timestamptz,
  visible_until timestamptz,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists editorial_sections_home_idx
  on editorial_sections (homepage_visible, enabled, archived, sort_order)
  where homepage_visible = true and enabled = true and archived = false;

create table if not exists editorial_section_items (
  id text primary key,
  section_id text not null references editorial_sections(id) on delete cascade,
  article_id text not null,
  article_slug text not null default '',
  rank int not null default 0,
  pinned boolean not null default false,
  added_by text,
  note text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  unique (section_id, article_id)
);

create index if not exists editorial_section_items_section_idx
  on editorial_section_items (section_id, rank, pinned);

create table if not exists article_editorial_labels (
  article_id text not null,
  label_key text not null,
  assigned_by text,
  assigned_at timestamptz not null default now(),
  primary key (article_id, label_key)
);

create index if not exists article_editorial_labels_label_idx
  on article_editorial_labels (label_key, assigned_at desc);

create table if not exists editorial_audit_log (
  id text primary key,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  detail text not null default '',
  actor_id text,
  created_at timestamptz not null default now()
);

create index if not exists editorial_audit_log_entity_idx
  on editorial_audit_log (entity_type, entity_id, created_at desc);

-- Article-level editorial flags (non-destructive)
alter table articles add column if not exists is_breaking boolean not null default false;
alter table articles add column if not exists is_exclusive boolean not null default false;
alter table articles add column if not exists is_investigation boolean not null default false;
alter table articles add column if not exists is_long_read boolean not null default false;
alter table articles add column if not exists is_live_update boolean not null default false;
alter table articles add column if not exists editorial_priority int not null default 0;
alter table articles add column if not exists editorial_expires_at timestamptz;

create index if not exists articles_breaking_idx on articles (is_breaking, published_at desc) where is_breaking = true;
create index if not exists articles_editorial_priority_idx on articles (editorial_priority desc, published_at desc);
