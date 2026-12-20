CREATE TABLE IF NOT EXISTS hub_categories (
  id text PRIMARY KEY,
  hub_key text NOT NULL,
  slug text NOT NULL,
  name text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hub_key, slug)
);
CREATE INDEX IF NOT EXISTS idx_hub_cat_hub ON hub_categories(hub_key, sort_order);
