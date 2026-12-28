-- EventsHub completion: paid bookings, refunds, payout decisions, audit trail, ticket history.
-- Additive and idempotent. Run migrations from Desk before using these features.

ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS payment_ref text DEFAULT '';
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS ticket_type_id text DEFAULT '';
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS payment_attempt_at timestamptz;
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS refund_status text DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_event_reg_payref ON event_registrations(payment_ref);

ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS decided_by text DEFAULT '';
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS decided_at timestamptz;
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS paid_at timestamptz;

CREATE TABLE IF NOT EXISTS event_refund_requests (
  id text PRIMARY KEY,
  registration_id text NOT NULL,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  requested_by text NOT NULL DEFAULT '',
  requested_role text NOT NULL DEFAULT '',
  amount_cents int NOT NULL DEFAULT 0,
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'requested',
  decided_by text NOT NULL DEFAULT '',
  decided_at timestamptz,
  provider_ref text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_erf_status ON event_refund_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_erf_registration ON event_refund_requests(registration_id);

CREATE TABLE IF NOT EXISTS event_audit_log (
  id text PRIMARY KEY,
  actor_id text NOT NULL DEFAULT '',
  action text NOT NULL,
  entity text NOT NULL DEFAULT '',
  entity_id text NOT NULL DEFAULT '',
  event_id text NOT NULL DEFAULT '',
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eal_event ON event_audit_log(event_id, created_at DESC);
