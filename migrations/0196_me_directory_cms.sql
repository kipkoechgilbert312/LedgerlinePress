CREATE TABLE IF NOT EXISTS me_directory_links (
  id text PRIMARY KEY,
  group_key text NOT NULL,
  label text NOT NULL,
  href text NOT NULL,
  summary text NOT NULL DEFAULT '',
  page_slug text NOT NULL DEFAULT '',
  sort_order int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_me_dir_group ON me_directory_links(group_key, sort_order);
