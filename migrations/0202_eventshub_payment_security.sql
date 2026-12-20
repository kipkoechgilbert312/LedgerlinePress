-- EventsHub payment security remediation (follow-up to 0201)
-- Additive only. Does not rewrite 0201. Do not apply until audit/tests pass.

-- ---------------------------------------------------------------------------
-- Extend stk_payment_intents for EventsHub correlation & amount verification
-- ---------------------------------------------------------------------------
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'KES';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS organizer_id text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS event_id text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS purpose text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS resource_type text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS resource_id text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS mpesa_receipt text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS expected_amount_cents int;
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS verified_amount_cents int;
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS review_reason text DEFAULT '';
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS fulfilled_at timestamptz;
ALTER TABLE stk_payment_intents ADD COLUMN IF NOT EXISTS idempotency_key text DEFAULT '';

-- Status values used: pending | prompted | paid | failed | cancelled | expired | review_required
CREATE INDEX IF NOT EXISTS stk_intents_idem_idx ON stk_payment_intents (idempotency_key) WHERE idempotency_key <> '';
CREATE INDEX IF NOT EXISTS stk_intents_receipt_idx ON stk_payment_intents (mpesa_receipt) WHERE mpesa_receipt <> '';
CREATE INDEX IF NOT EXISTS stk_intents_eventshub_idx ON stk_payment_intents (feature_key, status) WHERE feature_key LIKE 'eventshub%';

-- ---------------------------------------------------------------------------
-- Manual payment review queue (client refs are evidence only)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS eventshub_manual_payment_reviews (
  id text PRIMARY KEY,
  organizer_id text NOT NULL,
  event_id text,
  resource_type text NOT NULL,
  resource_id text NOT NULL,
  amount_cents int NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  submitted_ref text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending', -- pending | verified | rejected
  verifier_user_id text DEFAULT '',
  verified_at timestamptz,
  reason text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eh_manual_status ON eventshub_manual_payment_reviews(status, created_at DESC);

-- ---------------------------------------------------------------------------
-- Ticket reservations (hold capacity until payment verified or expiry)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_ticket_reservations (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  ticket_type_id text NOT NULL,
  buyer_user_id text,
  buyer_email text DEFAULT '',
  quantity int NOT NULL DEFAULT 1,
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'held', -- held | converted | released | expired
  intent_id text DEFAULT '',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_etr_type_status ON event_ticket_reservations(ticket_type_id, status);
CREATE INDEX IF NOT EXISTS idx_etr_expires ON event_ticket_reservations(expires_at) WHERE status = 'held';

-- ---------------------------------------------------------------------------
-- Merchandise reservations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_merch_reservations (
  id text PRIMARY KEY,
  merch_id text NOT NULL,
  event_id text NOT NULL,
  quantity int NOT NULL DEFAULT 1,
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'held',
  intent_id text DEFAULT '',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Booth reservations
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_booth_reservations (
  id text PRIMARY KEY,
  booth_id text NOT NULL,
  event_id text NOT NULL,
  business_name text DEFAULT '',
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'held',
  intent_id text DEFAULT '',
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Ledger idempotency: unique provider_ref per kind when non-empty (EventsHub)
-- ---------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS event_ledger_provider_ref_uidx
  ON event_ledger (kind, provider_ref)
  WHERE provider_ref IS NOT NULL AND provider_ref <> '';

-- Withdrawal status machine support
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS approved_by text DEFAULT '';
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE event_withdrawals ADD COLUMN IF NOT EXISTS reversed_at timestamptz;

-- Promotion / resource status hygiene (ensure pending until verified)
ALTER TABLE event_promotion_campaigns ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE organizer_subscriptions ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_certificates ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_comms_packages ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_data_reports ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_job_fair_listings ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_media_packages ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_sponsorship_deals ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_exhibitor_bookings ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_vendor_applications ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_service_leads ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_photo_sales ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';
ALTER TABLE event_merch_orders ADD COLUMN IF NOT EXISTS intent_id text DEFAULT '';

-- Feature STK enable for EventsHub keys
INSERT INTO feature_stk_enabled (feature_key, enabled, min_cents, label) VALUES
  ('eventshub', true, 100, 'EventsHub payments'),
  ('eventshub_posting', true, 100, 'Event posting fee'),
  ('eventshub_promotion', true, 100, 'Event promotion'),
  ('eventshub_qr', true, 100, 'QR check-in'),
  ('eventshub_subscription', true, 100, 'Organizer subscription'),
  ('eventshub_ticket', true, 100, 'Event ticket'),
  ('eventshub_booth', true, 100, 'Exhibitor booth'),
  ('eventshub_vendor', true, 100, 'Vendor registration'),
  ('eventshub_lead', true, 100, 'Service lead'),
  ('eventshub_certificate', true, 100, 'Certificate'),
  ('eventshub_comms', true, 100, 'Comms package'),
  ('eventshub_photo', true, 100, 'Photo purchase'),
  ('eventshub_merch', true, 100, 'Merchandise'),
  ('eventshub_report', true, 100, 'Data report'),
  ('eventshub_media', true, 100, 'Media package'),
  ('eventshub_jobfair', true, 100, 'Job fair listing'),
  ('eventshub_management', true, 100, 'Event management service'),
  ('eventshub_sponsorship', true, 100, 'Sponsorship deal')
ON CONFLICT (feature_key) DO NOTHING;
