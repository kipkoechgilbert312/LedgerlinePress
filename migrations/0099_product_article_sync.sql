-- Product-to-Article Linking & Automatic Product Sync
-- Sources: Shopify, WooCommerce, XML feed, manual/CSV

alter table site_settings add column if not exists product_sync_enabled boolean not null default true;
alter table site_settings add column if not exists product_auto_recommend boolean not null default false;
alter table site_settings add column if not exists product_max_cards_per_article int not null default 3;
alter table site_settings add column if not exists product_min_relevance_score numeric(5,2) not null default 0.35;

create table if not exists product_sources (
  id text primary key,
  owner_id text not null default '',
  name text not null,
  source_type text not null, -- shopify | woocommerce | xml | manual | csv
  store_url text not null default '',
  -- encrypted / redacted credentials stored as JSON blob (never expose to client)
  credentials_json text not null default '{}',
  feed_url text not null default '',
  field_map_json text not null default '{}',
  status text not null default 'active', -- active | paused | error | disconnected
  last_sync_at timestamptz,
  last_sync_status text not null default '',
  last_error text not null default '',
  product_count int not null default 0,
  auto_sync boolean not null default true,
  sync_interval_minutes int not null default 360,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists product_sources_owner_idx on product_sources (owner_id);

create table if not exists products (
  id text primary key,
  source_id text not null references product_sources(id) on delete cascade,
  external_id text not null default '',
  name text not null,
  description text not null default '',
  brand text not null default '',
  category text not null default '',
  tags text not null default '', -- comma-separated
  price_cents int not null default 0,
  compare_at_cents int not null default 0,
  currency text not null default 'KES',
  image_url text not null default '',
  product_url text not null default '',
  availability text not null default 'in_stock', -- in_stock | out_of_stock | preorder | discontinued
  sku text not null default '',
  attributes_json text not null default '{}',
  search_text text not null default '', -- denormalized for matching
  active boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_id, external_id)
);
create index if not exists products_source_idx on products (source_id, active);
create index if not exists products_category_idx on products (category);
create index if not exists products_search_idx on products using gin (to_tsvector('english', search_text));

create table if not exists product_sync_runs (
  id text primary key,
  source_id text not null references product_sources(id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running', -- running | success | partial | failed
  imported_count int not null default 0,
  updated_count int not null default 0,
  deactivated_count int not null default 0,
  error_count int not null default 0,
  error_log text not null default '',
  trigger_type text not null default 'manual' -- manual | schedule | webhook
);
create index if not exists product_sync_runs_source_idx on product_sync_runs (source_id, started_at desc);

create table if not exists article_product_links (
  id text primary key,
  article_id text not null,
  product_id text not null references products(id) on delete cascade,
  placement text not null default 'after_section', -- after_heading | after_paragraph | end | selected
  placement_key text not null default '', -- heading text or paragraph index
  rank int not null default 100,
  mode text not null default 'manual', -- manual | auto
  relevance_score numeric(6,4) not null default 0,
  status text not null default 'approved', -- suggested | approved | rejected | hidden
  label text not null default '', -- optional override title
  created_by text not null default '',
  created_at timestamptz not null default now(),
  unique (article_id, product_id, placement, placement_key)
);
create index if not exists article_product_links_article_idx on article_product_links (article_id, status, rank);

create table if not exists product_click_events (
  id text primary key,
  product_id text not null,
  article_id text not null default '',
  link_id text not null default '',
  user_id text not null default '',
  ip text not null default '',
  user_agent text not null default '',
  referrer text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists product_click_events_product_idx on product_click_events (product_id, created_at desc);
create index if not exists product_click_events_article_idx on product_click_events (article_id, created_at desc);

create table if not exists product_impressions (
  id text primary key,
  product_id text not null,
  article_id text not null default '',
  link_id text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists product_impressions_product_idx on product_impressions (product_id, created_at desc);
