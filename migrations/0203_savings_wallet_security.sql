-- Ledgerline Wealth / Savings Wallet security remediation
-- Additive only. Do not apply to production without explicit approval.

-- Wallet settings already partially on savings_settings (0156); ensure present + terms version
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS wallet_enabled boolean NOT NULL DEFAULT true;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS wallet_withdraw_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS wallet_deposit_withdrawable boolean NOT NULL DEFAULT false;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS auto_credit_on_stk boolean NOT NULL DEFAULT true;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS auto_credit_on_verify boolean NOT NULL DEFAULT true;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS current_terms_version text NOT NULL DEFAULT '1';
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS min_wallet_withdraw_cents int NOT NULL DEFAULT 10000;
ALTER TABLE savings_settings ADD COLUMN IF NOT EXISTS wallet_withdraw_fee_cents int NOT NULL DEFAULT 0;

-- Deposit verification hardening
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS expected_amount_cents bigint;
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS verified_amount_cents bigint;
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS mpesa_receipt text NOT NULL DEFAULT '';
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS provider_confirmed_at timestamptz;
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS verification_source text NOT NULL DEFAULT ''; -- stk_callback | admin_manual
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS verifier_user_id text NOT NULL DEFAULT '';
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS idempotency_key text NOT NULL DEFAULT '';
ALTER TABLE savings_wallet_deposits ADD COLUMN IF NOT EXISTS review_reason text NOT NULL DEFAULT '';

-- Expand status check is not easily altered; app enforces: pending|stk_sent|pending_verification|provider_confirmed|verified|credited|failed|cancelled|review_required
-- Keep legacy statuses for compatibility.

CREATE UNIQUE INDEX IF NOT EXISTS savings_wallet_deposits_checkout_uidx
  ON savings_wallet_deposits (checkout_request_id) WHERE checkout_request_id <> '';
CREATE UNIQUE INDEX IF NOT EXISTS savings_wallet_deposits_receipt_uidx
  ON savings_wallet_deposits (mpesa_receipt) WHERE mpesa_receipt <> '';
CREATE UNIQUE INDEX IF NOT EXISTS savings_wallet_deposits_idem_uidx
  ON savings_wallet_deposits (idempotency_key) WHERE idempotency_key <> '';

-- Wallet withdrawals full lifecycle
CREATE TABLE IF NOT EXISTS savings_wallet_withdrawals (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  amount_cents bigint NOT NULL CHECK (amount_cents > 0),
  fee_cents bigint NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  destination text NOT NULL DEFAULT '',
  method text NOT NULL DEFAULT 'mpesa',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','processing','paid','rejected','failed','reversed')),
  reserved_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  approved_by text NOT NULL DEFAULT '',
  processing_at timestamptz,
  paid_at timestamptz,
  rejected_at timestamptz,
  failed_at timestamptz,
  reversed_at timestamptz,
  admin_note text NOT NULL DEFAULT '',
  provider_ref text NOT NULL DEFAULT '',
  conversation_id text NOT NULL DEFAULT '',
  originator_conversation_id text NOT NULL DEFAULT '',
  idempotency_key text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sw_withdraw_user_idx ON savings_wallet_withdrawals (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sw_withdraw_status_idx ON savings_wallet_withdrawals (status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS sw_withdraw_idem_uidx
  ON savings_wallet_withdrawals (idempotency_key) WHERE idempotency_key <> '';
CREATE UNIQUE INDEX IF NOT EXISTS sw_withdraw_provider_uidx
  ON savings_wallet_withdrawals (provider_ref) WHERE provider_ref <> '';

-- Reserved balance on wallet
ALTER TABLE savings_wallets ADD COLUMN IF NOT EXISTS reserved_cents bigint NOT NULL DEFAULT 0;

-- Account term snapshots (immutable at open/fund)
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS snapshot_lock_months int;
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS snapshot_interest_apr_bps int;
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS snapshot_interest_type text DEFAULT 'simple';
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS snapshot_product_name text DEFAULT '';
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS funded_at timestamptz;
ALTER TABLE savings_accounts ADD COLUMN IF NOT EXISTS terms_content_hash text DEFAULT '';

-- Original savings deposits: store checkout for exact match
ALTER TABLE savings_deposits ADD COLUMN IF NOT EXISTS checkout_request_id text NOT NULL DEFAULT '';
ALTER TABLE savings_deposits ADD COLUMN IF NOT EXISTS merchant_request_id text NOT NULL DEFAULT '';
ALTER TABLE savings_deposits ADD COLUMN IF NOT EXISTS expected_amount_cents bigint;
ALTER TABLE savings_deposits ADD COLUMN IF NOT EXISTS mpesa_receipt text NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS savings_deposits_checkout_uidx
  ON savings_deposits (checkout_request_id) WHERE checkout_request_id <> '';

-- Finance audit log
CREATE TABLE IF NOT EXISTS finance_audit_log (
  id text PRIMARY KEY,
  actor_user_id text NOT NULL DEFAULT '',
  action text NOT NULL,
  target_type text NOT NULL DEFAULT '',
  target_id text NOT NULL DEFAULT '',
  before_json text NOT NULL DEFAULT '{}',
  after_json text NOT NULL DEFAULT '{}',
  reason text NOT NULL DEFAULT '',
  correlation_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS finance_audit_actor_idx ON finance_audit_log (actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS finance_audit_target_idx ON finance_audit_log (target_type, target_id);

-- Referral commission ledger
CREATE TABLE IF NOT EXISTS savings_referral_earnings (
  id text PRIMARY KEY,
  referral_id text NOT NULL DEFAULT '',
  referrer_user_id text NOT NULL,
  deposit_id text NOT NULL DEFAULT '',
  amount_cents bigint NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'KES',
  status text NOT NULL DEFAULT 'earned'
    CHECK (status IN ('earned','payable','paid','reversed','held')),
  paid_at timestamptz,
  payout_ref text NOT NULL DEFAULT '',
  idempotency_key text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS sre_idem_uidx
  ON savings_referral_earnings (idempotency_key) WHERE idempotency_key <> '';

-- Durable STK callback events for retry
CREATE TABLE IF NOT EXISTS mpesa_callback_events (
  id text PRIMARY KEY,
  source text NOT NULL DEFAULT 'stk', -- stk | b2c
  checkout_request_id text NOT NULL DEFAULT '',
  merchant_request_id text NOT NULL DEFAULT '',
  conversation_id text NOT NULL DEFAULT '',
  result_code int,
  amount_kes numeric,
  mpesa_receipt text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  raw_json text NOT NULL DEFAULT '',
  process_status text NOT NULL DEFAULT 'received'
    CHECK (process_status IN ('received','processed','failed','dead')),
  process_error text NOT NULL DEFAULT '',
  attempts int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);
CREATE INDEX IF NOT EXISTS mpesa_cb_checkout_idx ON mpesa_callback_events (checkout_request_id);
CREATE INDEX IF NOT EXISTS mpesa_cb_status_idx ON mpesa_callback_events (process_status, created_at);
