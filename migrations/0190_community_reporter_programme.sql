-- Community Reporter programme extensions (additive)
CREATE TABLE IF NOT EXISTS community_reporter_applications (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  full_name text,
  phone text,
  county text,
  town text,
  categories text,
  experience text,
  motivation text,
  status text NOT NULL DEFAULT 'submitted',
  handbook_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cra_user ON community_reporter_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_cra_status ON community_reporter_applications(status);

CREATE TABLE IF NOT EXISTS community_reporter_handbook (
  id text PRIMARY KEY,
  version text NOT NULL,
  body text NOT NULL DEFAULT '',
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS community_reporter_policy_acceptances (
  user_id text NOT NULL,
  handbook_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, handbook_version)
);

CREATE TABLE IF NOT EXISTS community_reporter_reward_rules (
  id text PRIMARY KEY,
  reward_type text NOT NULL,
  amount_cents int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  label text,
  created_at timestamptz NOT NULL DEFAULT now()
);
