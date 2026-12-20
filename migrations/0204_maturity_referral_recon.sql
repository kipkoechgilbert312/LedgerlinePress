-- Maturity processing, referral payout status, reconciliation helpers
-- Additive. Do not apply to production without approval.

CREATE TABLE IF NOT EXISTS savings_maturity_events (
  id text PRIMARY KEY,
  account_id text NOT NULL,
  user_id text NOT NULL,
  principal_cents bigint NOT NULL DEFAULT 0,
  interest_cents bigint NOT NULL DEFAULT 0,
  total_cents bigint NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  apr_bps int NOT NULL DEFAULT 0,
  lock_months int NOT NULL DEFAULT 0,
  interest_type text NOT NULL DEFAULT 'simple',
  matures_at timestamptz,
  processed_at timestamptz NOT NULL DEFAULT now(),
  destination text NOT NULL DEFAULT 'wallet', -- wallet | withdrawable
  status text NOT NULL DEFAULT 'posted',
  idempotency_key text NOT NULL DEFAULT '',
  actor_user_id text NOT NULL DEFAULT 'system',
  note text NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS sme_account_uidx ON savings_maturity_events (account_id) WHERE status = 'posted';
CREATE UNIQUE INDEX IF NOT EXISTS sme_idem_uidx ON savings_maturity_events (idempotency_key) WHERE idempotency_key <> '';
CREATE INDEX IF NOT EXISTS sme_user_idx ON savings_maturity_events (user_id, processed_at DESC);

ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS maturity_processed_at timestamptz;
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS maturity_interest_cents bigint NOT NULL DEFAULT 0;

-- Referral earnings already in 0203; ensure payable path columns
ALTER TABLE savings_referral_earnings ADD COLUMN IF NOT EXISTS approved_by text NOT NULL DEFAULT '';
ALTER TABLE savings_referral_earnings ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE savings_referral_earnings ADD COLUMN IF NOT EXISTS held_until timestamptz;
