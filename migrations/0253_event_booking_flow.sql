-- Event booking procedure: service fee, booking references, pending-payment expiry,
-- booking deadline, refund policy, directions. Additive and idempotent.

ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS attendee_fee_pct numeric NOT NULL DEFAULT 0;

ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS booking_ref text NOT NULL DEFAULT '';
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS service_fee_cents int NOT NULL DEFAULT 0;
ALTER TABLE event_registrations ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_reg_booking_ref ON event_registrations (booking_ref) WHERE booking_ref <> '';

ALTER TABLE events ADD COLUMN IF NOT EXISTS refund_policy text NOT NULL DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS booking_deadline timestamptz;
ALTER TABLE events ADD COLUMN IF NOT EXISTS directions_url text NOT NULL DEFAULT '';
