CREATE TABLE IF NOT EXISTS bizconnect_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  business_name text,
  category text,
  phone text,
  email text,
  city text,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_bca_user ON bizconnect_applications(user_id);
