CREATE TABLE IF NOT EXISTS eventshub_settings (
  id int PRIMARY KEY DEFAULT 1,
  activation_fee_cents int NOT NULL DEFAULT 0,
  activation_enabled boolean NOT NULL DEFAULT true,
  commission_pct numeric(6,2) NOT NULL DEFAULT 10,
  processing_fee_pct numeric(6,2) NOT NULL DEFAULT 0,
  min_withdrawal_cents int NOT NULL DEFAULT 50000,
  withdrawal_fee_cents int NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO eventshub_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS event_organizers (
  user_id text PRIMARY KEY,
  display_name text DEFAULT '',
  phone text DEFAULT '',
  activated boolean NOT NULL DEFAULT false,
  activation_paid_at timestamptz,
  activation_ref text DEFAULT '',
  payout_mpesa text DEFAULT '',
  payout_bank_name text DEFAULT '',
  payout_bank_account text DEFAULT '',
  payout_bank_branch text DEFAULT '',
  balance_cents int NOT NULL DEFAULT 0,
  pending_cents int NOT NULL DEFAULT 0,
  lifetime_gross_cents int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_ticket_types (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  name text NOT NULL,
  price_cents int NOT NULL DEFAULT 0,
  capacity int,
  sold int NOT NULL DEFAULT 0,
  sales_start timestamptz,
  sales_end timestamptz,
  max_per_buyer int NOT NULL DEFAULT 10,
  sort_order int NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true
);
CREATE INDEX IF NOT EXISTS idx_ett_event ON event_ticket_types(event_id);

CREATE TABLE IF NOT EXISTS event_tickets (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  ticket_type_id text,
  registration_id text,
  code text NOT NULL UNIQUE,
  attendee_name text NOT NULL DEFAULT '',
  attendee_email text NOT NULL DEFAULT '',
  attendee_phone text DEFAULT '',
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'valid',
  checked_in_at timestamptz,
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_et_event ON event_tickets(event_id);

CREATE TABLE IF NOT EXISTS event_ledger (
  id text PRIMARY KEY,
  organizer_id text NOT NULL,
  event_id text,
  ticket_id text,
  kind text NOT NULL,
  gross_cents int NOT NULL DEFAULT 0,
  commission_cents int NOT NULL DEFAULT 0,
  processing_cents int NOT NULL DEFAULT 0,
  net_cents int NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  provider text DEFAULT '',
  provider_ref text DEFAULT '',
  status text NOT NULL DEFAULT 'posted',
  meta jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_el_org ON event_ledger(organizer_id, created_at desc);

CREATE TABLE IF NOT EXISTS event_withdrawals (
  id text PRIMARY KEY,
  organizer_id text NOT NULL,
  amount_cents int NOT NULL,
  fee_cents int NOT NULL DEFAULT 0,
  method text NOT NULL DEFAULT 'mpesa',
  destination text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  admin_note text DEFAULT '',
  provider_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE events ADD COLUMN IF NOT EXISTS gallery_json jsonb DEFAULT '[]'::jsonb;
ALTER TABLE events ADD COLUMN IF NOT EXISTS payout_mpesa text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS payout_bank text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS require_organizer_activation boolean DEFAULT true;

ALTER TABLE events ADD COLUMN IF NOT EXISTS chief_guests_json jsonb DEFAULT '[]'::jsonb;
