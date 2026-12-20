-- Financial integrity constraints — additive only. Do not apply without approval.

-- Ledger idempotency
ALTER TABLE savings_wallet_ledger ADD COLUMN IF NOT EXISTS idempotency_key text NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS sw_ledger_idem_uidx
  ON savings_wallet_ledger (idempotency_key) WHERE idempotency_key <> '';

-- Wallet: reserved cannot exceed conceptual bounds (app enforces; soft check)
ALTER TABLE savings_wallets DROP CONSTRAINT IF EXISTS savings_wallets_reserved_nonneg;
ALTER TABLE savings_wallets ADD CONSTRAINT savings_wallets_reserved_nonneg
  CHECK (reserved_cents >= 0);

-- Payout attempt tracking for B2C
CREATE TABLE IF NOT EXISTS savings_wallet_payout_attempts (
  id text PRIMARY KEY,
  withdrawal_id text NOT NULL,
  attempt_no int NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted','accepted','rejected','ambiguous','timeout','settled')),
  conversation_id text NOT NULL DEFAULT '',
  originator_conversation_id text NOT NULL DEFAULT '',
  provider_response_json text NOT NULL DEFAULT '',
  error_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS swpa_wd_idx ON savings_wallet_payout_attempts (withdrawal_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS swpa_conv_uidx
  ON savings_wallet_payout_attempts (conversation_id) WHERE conversation_id <> '';
CREATE UNIQUE INDEX IF NOT EXISTS swpa_orig_uidx
  ON savings_wallet_payout_attempts (originator_conversation_id) WHERE originator_conversation_id <> '';

-- Structured columns on generic payouts table (if exists)
DO $$ BEGIN
  ALTER TABLE payouts ADD COLUMN IF NOT EXISTS conversation_id text NOT NULL DEFAULT '';
  ALTER TABLE payouts ADD COLUMN IF NOT EXISTS originator_conversation_id text NOT NULL DEFAULT '';
  ALTER TABLE payouts ADD COLUMN IF NOT EXISTS provider_tx_id text NOT NULL DEFAULT '';
EXCEPTION WHEN undefined_table THEN NULL;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS payouts_conversation_uidx
  ON payouts (conversation_id) WHERE conversation_id <> '';
CREATE UNIQUE INDEX IF NOT EXISTS payouts_originator_uidx
  ON payouts (originator_conversation_id) WHERE originator_conversation_id <> '';

-- Cron run log
CREATE TABLE IF NOT EXISTS finance_cron_runs (
  id text PRIMARY KEY,
  job text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  processed int NOT NULL DEFAULT 0,
  failed int NOT NULL DEFAULT 0,
  detail_json text NOT NULL DEFAULT '{}',
  actor text NOT NULL DEFAULT 'system:cron'
);
CREATE INDEX IF NOT EXISTS finance_cron_job_idx ON finance_cron_runs (job, started_at DESC);

-- Finance audit uniqueness for correlation (optional soft)
CREATE INDEX IF NOT EXISTS finance_audit_corr_idx ON finance_audit_log (correlation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS finance_audit_action_idx ON finance_audit_log (action, created_at DESC);
