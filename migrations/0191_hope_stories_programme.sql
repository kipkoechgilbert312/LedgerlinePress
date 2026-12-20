CREATE TABLE IF NOT EXISTS hope_contributor_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  full_name text,
  phone text,
  county text,
  town text,
  participation_type text,
  categories text,
  experience text,
  motivation text,
  status text NOT NULL DEFAULT 'submitted',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_hca_user ON hope_contributor_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_hca_status ON hope_contributor_applications(status);

CREATE TABLE IF NOT EXISTS hope_consent_records (
  id text PRIMARY KEY,
  story_id text,
  user_id text,
  subject_name text,
  consent_type text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hope_reward_rules (
  id text PRIMARY KEY,
  reward_type text NOT NULL,
  amount_cents int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  label text,
  created_at timestamptz NOT NULL DEFAULT now()
);
