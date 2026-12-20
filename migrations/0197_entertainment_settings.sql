CREATE TABLE IF NOT EXISTS entertainment_settings (
  id int PRIMARY KEY DEFAULT 1,
  earnings_enabled boolean NOT NULL DEFAULT false,
  auto_approve boolean NOT NULL DEFAULT false,
  require_verification boolean NOT NULL DEFAULT true,
  verification_deposit_cents int NOT NULL DEFAULT 0,
  guidelines_md text,
  earnings_info_md text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO entertainment_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
