
CREATE TABLE IF NOT EXISTS sokohub_seller_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  shop_name text,
  phone text,
  city text,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssa_user ON sokohub_seller_applications(user_id);
