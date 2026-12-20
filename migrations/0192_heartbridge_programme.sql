
CREATE TABLE IF NOT EXISTS heartbridge_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  full_name text,
  phone text,
  county text,
  town text,
  participation_type text,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_hba_user ON heartbridge_applications(user_id);

CREATE TABLE IF NOT EXISTS heartbridge_policy_acceptances (
  user_id text NOT NULL,
  policy_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, policy_version)
);
