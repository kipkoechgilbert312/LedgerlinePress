-- 0206: Structured provider IDs on payouts + reconciliation queue.
-- Additive. Does NOT change balances or mark payouts paid/failed.
-- IMPORTANT: Apply this migration BEFORE running the backfill script with --apply.
-- Unique indexes are partial and only apply to non-empty values. Resolve
-- existing duplicate non-empty values (via dry-run backfill report) before
-- relying on uniqueness in production callbacks.

ALTER TABLE payouts ADD COLUMN IF NOT EXISTS conversation_id text NOT NULL DEFAULT '';
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS originator_conversation_id text NOT NULL DEFAULT '';
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS provider_tx_id text NOT NULL DEFAULT '';
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT '';
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS provider_reference text NOT NULL DEFAULT '';
ALTER TABLE payouts ADD COLUMN IF NOT EXISTS correlation_status text NOT NULL DEFAULT 'unknown';

DO $$ BEGIN
  ALTER TABLE payouts DROP CONSTRAINT IF EXISTS payouts_correlation_status_check;
  ALTER TABLE payouts ADD CONSTRAINT payouts_correlation_status_check
    CHECK (correlation_status IN (
      'unknown', 'structured', 'backfilled', 'needs_review', 'duplicate_conflict', 'ambiguous'
    ));
EXCEPTION WHEN others THEN NULL;
END $$;

-- Non-unique indexes for lookup (safe even with legacy duplicates)
CREATE INDEX IF NOT EXISTS payouts_conversation_idx
  ON payouts (conversation_id) WHERE conversation_id <> '';
CREATE INDEX IF NOT EXISTS payouts_originator_idx
  ON payouts (originator_conversation_id) WHERE originator_conversation_id <> '';
CREATE INDEX IF NOT EXISTS payouts_provider_tx_idx
  ON payouts (provider_tx_id) WHERE provider_tx_id <> '';
CREATE INDEX IF NOT EXISTS payouts_correlation_status_idx
  ON payouts (correlation_status) WHERE correlation_status IN ('needs_review', 'ambiguous', 'duplicate_conflict');
CREATE INDEX IF NOT EXISTS payouts_provider_ref_idx
  ON payouts (provider_reference) WHERE provider_reference <> '';

-- Unique constraints: only create if no duplicates exist among non-empty values.
-- Run after backfill dry-run + manual cleanup of conflicts.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM payouts
    WHERE conversation_id <> ''
    GROUP BY conversation_id HAVING COUNT(*) > 1
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS payouts_conversation_uidx
      ON payouts (conversation_id) WHERE conversation_id <> '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM payouts
    WHERE originator_conversation_id <> ''
    GROUP BY originator_conversation_id HAVING COUNT(*) > 1
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS payouts_originator_uidx
      ON payouts (originator_conversation_id) WHERE originator_conversation_id <> '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM payouts
    WHERE provider_tx_id <> ''
    GROUP BY provider_tx_id HAVING COUNT(*) > 1
  ) THEN
    CREATE UNIQUE INDEX IF NOT EXISTS payouts_provider_tx_uidx
      ON payouts (provider_tx_id) WHERE provider_tx_id <> '';
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS payout_reconciliation_queue (
  id text PRIMARY KEY,
  payout_id text NOT NULL,
  reason text NOT NULL DEFAULT '',
  extracted_candidates jsonb NOT NULL DEFAULT '[]',
  detail_snapshot text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'resolved', 'ignored')),
  resolved_by text,
  resolved_at timestamptz,
  resolution_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS prq_status_idx ON payout_reconciliation_queue (status, created_at DESC);
CREATE INDEX IF NOT EXISTS prq_payout_idx ON payout_reconciliation_queue (payout_id);
-- Prevent duplicate open rows for same payout + reason
CREATE UNIQUE INDEX IF NOT EXISTS prq_open_unique
  ON payout_reconciliation_queue (payout_id, reason) WHERE status = 'open';

COMMENT ON COLUMN payouts.correlation_status IS
  'unknown=legacy; structured=modern write; backfilled=safe parse; needs_review/ambiguous/duplicate_conflict=manual';
