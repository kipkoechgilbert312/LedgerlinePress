-- Admin rules for homepage sections (strategy section 12). One row per section key.
-- A missing row means "use the defaults": the section keeps its family rule, the
-- standard minimum of two stories, no cap, and is hideable by the reader.
create table if not exists homepage_section_rules (
  section_key text primary key,
  family text not null default '',
  locked boolean not null default false,
  hideable boolean not null default true,
  personalise boolean,
  min_items int not null default 2 check (min_items between 1 and 12),
  max_items int not null default 0 check (max_items between 0 and 40),
  protected boolean not null default false,
  position int,
  updated_at timestamptz not null default now()
);
