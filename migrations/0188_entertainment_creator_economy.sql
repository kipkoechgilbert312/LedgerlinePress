ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS earn_how_md text NOT NULL DEFAULT '';
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS earn_mode text NOT NULL DEFAULT 'engagement';
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS pay_per_like_cents int NOT NULL DEFAULT 0;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS pay_per_share_cents int NOT NULL DEFAULT 0;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS pay_per_view_cents int NOT NULL DEFAULT 0;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS pay_per_approved_cents int NOT NULL DEFAULT 0;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS verification_mode text NOT NULL DEFAULT 'admin';
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS auto_verify boolean NOT NULL DEFAULT false;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS fast_approval_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE entertainment_settings ADD COLUMN IF NOT EXISTS fast_approval_deposit_cents int NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS entertainment_post_views (
  post_id text NOT NULL,
  viewer_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, viewer_key)
);

CREATE TABLE IF NOT EXISTS entertainment_creators (
  user_id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'pending',
  verified_at timestamptz,
  verification_method text,
  fast_approval_paid_cents int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
