-- Configurable homepage sections, built by administrators without code changes. Additive and idempotent.
create table if not exists homepage_sections (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  slot text not null default 'centre' check (slot in ('centre', 'left', 'right', 'full')),
  position int not null default 100,
  layout text not null default 'grid' check (layout in ('feature', 'grid', 'list', 'spotlight')),
  ranking text not null default 'newest' check (ranking in ('newest', 'featured', 'most_discussed', 'most_shared', 'rising', 'nearby')),
  item_count int not null default 4 check (item_count between 1 and 12),
  min_items int not null default 2 check (min_items between 1 and 12),
  status text not null default 'draft' check (status in ('draft', 'published', 'scheduled', 'hidden')),
  publish_at timestamptz,
  unpublish_at timestamptz,
  created_by text not null default '',
  updated_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists homepage_sections_order_idx on homepage_sections (status, slot, position);

create table if not exists homepage_section_categories (
  section_id text not null references homepage_sections (id) on delete cascade,
  category_id text not null references community_categories (id) on delete cascade,
  primary key (section_id, category_id)
);
