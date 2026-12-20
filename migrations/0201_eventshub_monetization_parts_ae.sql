-- EventsHub Monetization Parts A–E
-- Paid posting, featured/promotion, ticketing fees, VIP, QR, virtual,
-- sponsorship, exhibitors, vendors, service providers, venue commissions,
-- organizer subscriptions, attendee management, certificates, invitations,
-- SMS/email packages, photo sales, merchandise, job fairs, media coverage, data reports.

-- ---------------------------------------------------------------------------
-- Settings expansion (pricing defaults for A–E)
-- ---------------------------------------------------------------------------
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS free_listing_allowance int NOT NULL DEFAULT 1;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS paid_posting_fee_cents int NOT NULL DEFAULT 50000; -- KES 500
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS featured_fee_cents int NOT NULL DEFAULT 100000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS promotion_package_min_cents int NOT NULL DEFAULT 100000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS ticket_service_fee_cents int NOT NULL DEFAULT 5000; -- KES 50
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS ticket_commission_pct numeric(6,2) NOT NULL DEFAULT 5;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS qr_checkin_fee_cents int NOT NULL DEFAULT 100000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS certificate_fee_cents int NOT NULL DEFAULT 5000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS vendor_reg_fee_cents int NOT NULL DEFAULT 50000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS exhibitor_booth_min_cents int NOT NULL DEFAULT 100000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS sponsorship_commission_pct numeric(6,2) NOT NULL DEFAULT 10;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS service_lead_fee_cents int NOT NULL DEFAULT 20000;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS venue_commission_pct numeric(6,2) NOT NULL DEFAULT 5;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS photo_sale_commission_pct numeric(6,2) NOT NULL DEFAULT 15;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS merch_commission_pct numeric(6,2) NOT NULL DEFAULT 12;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS subscription_pro_cents int NOT NULL DEFAULT 99900;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS subscription_business_cents int NOT NULL DEFAULT 249900;
ALTER TABLE eventshub_settings ADD COLUMN IF NOT EXISTS event_management_min_cents int NOT NULL DEFAULT 200000;

-- ---------------------------------------------------------------------------
-- A. Event publishing / promotion
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_promotion_campaigns (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  kind text NOT NULL, -- featured | package | banner | promote
  title text DEFAULT '',
  budget_cents int NOT NULL DEFAULT 0,
  fee_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending', -- pending | paid | active | rejected | completed | paused
  placement text DEFAULT '', -- homepage | category | discovery | event_page
  starts_at timestamptz,
  ends_at timestamptz,
  payment_ref text DEFAULT '',
  admin_note text DEFAULT '',
  meta jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_epc_event ON event_promotion_campaigns(event_id);
CREATE INDEX IF NOT EXISTS idx_epc_org ON event_promotion_campaigns(organizer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_epc_status ON event_promotion_campaigns(status, starts_at);

-- Paid listing ledger entry helper flag on events
ALTER TABLE events ADD COLUMN IF NOT EXISTS posting_fee_paid boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS posting_fee_cents int DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS posting_payment_ref text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS promotion_package text DEFAULT '';
ALTER TABLE events ADD COLUMN IF NOT EXISTS management_service_requested boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS management_service_fee_cents int DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_virtual boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS virtual_access_fee_cents int DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS qr_checkin_enabled boolean DEFAULT false;
ALTER TABLE events ADD COLUMN IF NOT EXISTS qr_checkin_fee_paid boolean DEFAULT false;

-- ---------------------------------------------------------------------------
-- B. Ticketing extras
-- ---------------------------------------------------------------------------
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS is_vip boolean DEFAULT false;
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS upgrade_of text DEFAULT '';
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS service_fee_cents int DEFAULT 0;
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS commission_cents int DEFAULT 0;
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS qr_payload text DEFAULT '';
ALTER TABLE event_tickets ADD COLUMN IF NOT EXISTS checked_in_by text DEFAULT '';

ALTER TABLE event_ticket_types ADD COLUMN IF NOT EXISTS is_vip boolean DEFAULT false;
ALTER TABLE event_ticket_types ADD COLUMN IF NOT EXISTS is_virtual boolean DEFAULT false;
ALTER TABLE event_ticket_types ADD COLUMN IF NOT EXISTS benefits text DEFAULT '';

-- ---------------------------------------------------------------------------
-- C. Marketplace: sponsors, exhibitors, vendors, services, venues
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_sponsorship_opportunities (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  tier text DEFAULT 'standard', -- bronze | silver | gold | platinum | custom
  asking_cents int NOT NULL DEFAULT 0,
  benefits jsonb DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'open', -- open | reserved | sold | closed
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eso_event ON event_sponsorship_opportunities(event_id);

CREATE TABLE IF NOT EXISTS event_sponsorship_deals (
  id text PRIMARY KEY,
  opportunity_id text,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  sponsor_name text NOT NULL DEFAULT '',
  sponsor_contact text DEFAULT '',
  sponsor_user_id text,
  amount_cents int NOT NULL DEFAULT 0,
  commission_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'proposed', -- proposed | accepted | paid | cancelled
  payment_ref text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_esd_event ON event_sponsorship_deals(event_id);

CREATE TABLE IF NOT EXISTS event_exhibitor_booths (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  name text NOT NULL DEFAULT 'Booth',
  description text DEFAULT '',
  price_cents int NOT NULL DEFAULT 0,
  capacity int DEFAULT 1,
  booked int NOT NULL DEFAULT 0,
  location_label text DEFAULT '',
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eeb_event ON event_exhibitor_booths(event_id);

CREATE TABLE IF NOT EXISTS event_exhibitor_bookings (
  id text PRIMARY KEY,
  booth_id text NOT NULL,
  event_id text NOT NULL,
  business_name text NOT NULL DEFAULT '',
  contact_name text DEFAULT '',
  contact_email text DEFAULT '',
  contact_phone text DEFAULT '',
  user_id text,
  amount_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending', -- pending | paid | approved | rejected | cancelled
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eebk_event ON event_exhibitor_bookings(event_id);

CREATE TABLE IF NOT EXISTS event_vendor_applications (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  business_name text NOT NULL DEFAULT '',
  category text DEFAULT '', -- food | merchandise | services | other
  contact_name text DEFAULT '',
  contact_email text DEFAULT '',
  contact_phone text DEFAULT '',
  user_id text,
  fee_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending', -- pending | approved | rejected | paid
  payment_ref text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_eva_event ON event_vendor_applications(event_id);

CREATE TABLE IF NOT EXISTS event_service_providers (
  id text PRIMARY KEY,
  user_id text,
  display_name text NOT NULL,
  category text NOT NULL, -- photographer | videographer | dj | mc | decorator | caterer | sound | other
  bio text DEFAULT '',
  city text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  rate_cents int DEFAULT 0,
  portfolio_url text DEFAULT '',
  verified boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_esp_cat ON event_service_providers(category, active);

CREATE TABLE IF NOT EXISTS event_service_leads (
  id text PRIMARY KEY,
  provider_id text NOT NULL,
  event_id text,
  organizer_id text NOT NULL,
  message text DEFAULT '',
  fee_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open', -- open | contacted | booked | closed
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_venue_referrals (
  id text PRIMARY KEY,
  organizer_id text NOT NULL,
  event_id text,
  venue_name text NOT NULL,
  venue_contact text DEFAULT '',
  city text DEFAULT '',
  estimated_value_cents int DEFAULT 0,
  commission_cents int DEFAULT 0,
  status text NOT NULL DEFAULT 'referred', -- referred | confirmed | paid | cancelled
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- D. Premium organizer products
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS organizer_subscriptions (
  id text PRIMARY KEY,
  organizer_id text NOT NULL,
  plan text NOT NULL DEFAULT 'starter', -- starter | professional | business
  status text NOT NULL DEFAULT 'active', -- active | past_due | cancelled | expired
  price_cents int NOT NULL DEFAULT 0,
  period text NOT NULL DEFAULT 'monthly', -- monthly | annual
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  payment_ref text DEFAULT '',
  auto_renew boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_osub_org ON organizer_subscriptions(organizer_id, status);

ALTER TABLE event_organizers ADD COLUMN IF NOT EXISTS subscription_plan text DEFAULT 'starter';
ALTER TABLE event_organizers ADD COLUMN IF NOT EXISTS subscription_ends_at timestamptz;

CREATE TABLE IF NOT EXISTS event_certificates (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  attendee_name text NOT NULL DEFAULT '',
  attendee_email text DEFAULT '',
  registration_id text,
  ticket_id text,
  template_key text DEFAULT 'default',
  certificate_code text NOT NULL UNIQUE,
  issued_at timestamptz NOT NULL DEFAULT now(),
  fee_cents int NOT NULL DEFAULT 0,
  pdf_url text DEFAULT '',
  meta jsonb DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS idx_ecert_event ON event_certificates(event_id);

CREATE TABLE IF NOT EXISTS event_invitations (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  design_key text DEFAULT 'default',
  guest_name text DEFAULT '',
  guest_email text DEFAULT '',
  guest_phone text DEFAULT '',
  rsvp_status text DEFAULT 'pending', -- pending | accepted | declined
  sent_at timestamptz,
  responded_at timestamptz,
  package_fee_cents int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_einv_event ON event_invitations(event_id);

CREATE TABLE IF NOT EXISTS event_comms_packages (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  channel text NOT NULL, -- sms | email | push
  message_template text DEFAULT '',
  recipient_count int NOT NULL DEFAULT 0,
  unit_cost_cents int NOT NULL DEFAULT 0,
  total_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft', -- draft | queued | sent | failed
  payment_ref text DEFAULT '',
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- E. Additional revenue
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS event_photo_listings (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  photographer_id text,
  title text DEFAULT '',
  image_url text NOT NULL,
  price_cents int NOT NULL DEFAULT 0,
  sold_count int NOT NULL DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_photo_sales (
  id text PRIMARY KEY,
  listing_id text NOT NULL,
  event_id text NOT NULL,
  buyer_email text DEFAULT '',
  buyer_user_id text,
  amount_cents int NOT NULL DEFAULT 0,
  commission_cents int NOT NULL DEFAULT 0,
  payment_ref text DEFAULT '',
  status text NOT NULL DEFAULT 'paid',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_merchandise (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  price_cents int NOT NULL DEFAULT 0,
  stock int DEFAULT 0,
  sold int DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_merch_orders (
  id text PRIMARY KEY,
  merch_id text NOT NULL,
  event_id text NOT NULL,
  buyer_name text DEFAULT '',
  buyer_email text DEFAULT '',
  quantity int NOT NULL DEFAULT 1,
  amount_cents int NOT NULL DEFAULT 0,
  commission_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'paid',
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_media_packages (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  package_type text NOT NULL, -- coverage | interview | photo | video
  title text DEFAULT '',
  description text DEFAULT '',
  price_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'requested', -- requested | quoted | paid | delivered
  payment_ref text DEFAULT '',
  deliverable_url text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_data_reports (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  report_type text NOT NULL DEFAULT 'attendance', -- attendance | engagement | full
  fee_cents int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending', -- pending | ready | delivered
  payload jsonb DEFAULT '{}'::jsonb,
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_job_fair_listings (
  id text PRIMARY KEY,
  event_id text NOT NULL,
  organizer_id text NOT NULL,
  employer_name text NOT NULL,
  job_title text DEFAULT '',
  description text DEFAULT '',
  booth_fee_cents int DEFAULT 0,
  listing_fee_cents int DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  payment_ref text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Generic platform revenue ledger entries for EventsHub A–E streams
-- (reuses event_ledger kinds: posting_fee, featured, promotion, ticket_commission,
--  service_fee, qr_checkin, sponsorship_commission, vendor_fee, exhibitor_fee,
--  subscription, certificate, invitation, comms, photo_commission, merch_commission,
--  media_package, data_report, venue_commission, management_service)

COMMENT ON TABLE event_promotion_campaigns IS 'A: featured events, promotion packages, banner ads';
COMMENT ON TABLE event_sponsorship_opportunities IS 'C: sponsorship marketplace';
COMMENT ON TABLE event_exhibitor_booths IS 'C: exhibitor booth inventory';
COMMENT ON TABLE event_vendor_applications IS 'C: vendor registration fees';
COMMENT ON TABLE event_service_providers IS 'C: service-provider marketplace';
COMMENT ON TABLE organizer_subscriptions IS 'D: organizer subscription plans';
COMMENT ON TABLE event_certificates IS 'D: certificate generation';
COMMENT ON TABLE event_photo_listings IS 'E: event photography sales';
COMMENT ON TABLE event_merchandise IS 'E: event merchandise marketplace';
