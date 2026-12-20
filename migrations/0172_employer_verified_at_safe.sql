ALTER TABLE profiles ADD COLUMN IF NOT EXISTS employer_verified_at timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS employer_verified_by text NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
