-- Mini-shop: full verification fields, escrow checkout via LedgerlinePress,
-- delivery fees, tracking, buyer ack, invoices, seller analytics

alter table market_verification_requests add column if not exists kra_pin text not null default '';
alter table market_verification_requests add column if not exists business_reg_no text not null default '';
alter table market_verification_requests add column if not exists business_location text not null default '';
alter table market_verification_requests add column if not exists id_document_front_url text not null default '';
alter table market_verification_requests add column if not exists id_document_back_url text not null default '';
alter table market_verification_requests add column if not exists phone text not null default '';
alter table market_verification_requests add column if not exists email text not null default '';

-- Admin toggles for what verification requires
create table if not exists market_compliance_settings (
  id int primary key default 1 check (id = 1),
  require_kra_pin boolean not null default true,
  require_business_reg boolean not null default true,
  require_id_document boolean not null default true,
  require_business_location boolean not null default true,
  tracking_enabled boolean not null default true,
  require_tracking_before_ship boolean not null default true,
  buyer_ack_enabled boolean not null default true,
  sale_fee_bps int not null default 1000,
  terms_md text not null default '',
  terms_version text not null default '1',
  require_terms_accept boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into market_compliance_settings (id) values (1) on conflict do nothing;
update market_compliance_settings set terms_md = E'# LedgerlinePress Mini Shop Terms\n\n## Buyers\n1. You must register and provide accurate delivery contacts and address.\n2. Prices include or exclude delivery as shown at checkout.\n3. Payment is collected by LedgerlinePress and released to the seller after fees and delivery rules.\n4. Track your order and acknowledge receipt when the parcel arrives.\n5. Report suspected scams immediately. Fraud leads to account bans.\n\n## Sellers\n1. Only verified sellers may list products/services.\n2. Provide accurate descriptions, images, and prices. Discounts must be genuine.\n3. You set payout details (M-Pesa phone, till, or paybill) for LedgerlinePress to credit you — buyers never pay you directly on-platform.\n4. Fill tracking details (courier/driver/vehicle) before handover when tracking is enabled.\n5. Scamming buyers results in permanent ban and withheld funds where lawful.\n\n## Platform\nLedgerlinePress may request KRA PIN and business registration for compliance when enabled. Platform sale fees are deducted before seller payout.\n'
where id = 1 and (terms_md is null or terms_md = '');

-- Products enhance
alter table market_listings add column if not exists discount_percent int not null default 0;
alter table market_listings add column if not exists compare_at_cents int not null default 0;
alter table market_listings add column if not exists delivery_mode text not null default 'none'; -- none | free | paid | seller_arranged
alter table market_listings add column if not exists delivery_fee_cents int not null default 0;
alter table market_listings add column if not exists delivery_note text not null default '';
alter table market_listings add column if not exists clicks int not null default 0;
alter table market_listings add column if not exists shares int not null default 0;
alter table market_listings add column if not exists stock int not null default 100;

-- Buyer addresses
create table if not exists market_buyer_addresses (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  county text not null default '',
  city text not null default '',
  address_line text not null default '',
  landmark text not null default '',
  is_default boolean not null default true,
  created_at timestamptz not null default now()
);

-- Orders (escrow via LedgerlinePress)
create table if not exists market_orders (
  id text primary key default gen_random_uuid()::text,
  order_number text not null unique,
  buyer_id text not null,
  seller_id text not null,
  listing_id text not null,
  quantity int not null default 1,
  unit_price_cents int not null default 0,
  discount_cents int not null default 0,
  delivery_fee_cents int not null default 0,
  subtotal_cents int not null default 0,
  platform_fee_cents int not null default 0,
  seller_net_cents int not null default 0,
  total_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'pending_payment',
  -- pending_payment | paid_held | preparing | in_transit | delivered | completed | cancelled | refunded | disputed
  payment_ref text not null default '',
  payment_method text not null default '',
  terms_version text not null default '',
  buyer_name text not null default '',
  buyer_phone text not null default '',
  buyer_email text not null default '',
  ship_county text not null default '',
  ship_city text not null default '',
  ship_address text not null default '',
  ship_landmark text not null default '',
  tracking_number text not null default '',
  courier_name text not null default '',
  courier_phone text not null default '',
  driver_name text not null default '',
  driver_phone text not null default '',
  vehicle_reg text not null default '',
  tracking_note text not null default '',
  tracking_filled_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  buyer_ack_at timestamptz,
  buyer_ack_token text not null default '',
  seller_payout_status text not null default 'pending', -- pending | queued | paid | held
  seller_payout_ref text not null default '',
  invoice_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Compatibility with legacy market_orders table
alter table market_orders
  add column if not exists order_number text not null default '',
  add column if not exists buyer_id text not null default '',
  add column if not exists seller_id text not null default '',
  add column if not exists listing_id text not null default '',
  add column if not exists quantity int not null default 1,
  add column if not exists unit_price_cents int not null default 0,
  add column if not exists discount_cents int not null default 0,
  add column if not exists delivery_fee_cents int not null default 0,
  add column if not exists subtotal_cents int not null default 0,
  add column if not exists platform_fee_cents int not null default 0,
  add column if not exists seller_net_cents int not null default 0,
  add column if not exists total_cents int not null default 0,
  add column if not exists currency text not null default 'KES',
  add column if not exists terms_version text not null default '',
  add column if not exists payment_method text not null default '',
  add column if not exists buyer_name text not null default '',
  add column if not exists buyer_phone text not null default '',
  add column if not exists buyer_email text not null default '',
  add column if not exists ship_county text not null default '',
  add column if not exists ship_city text not null default '',
  add column if not exists ship_address text not null default '',
  add column if not exists ship_landmark text not null default '',
  add column if not exists tracking_number text not null default '',
  add column if not exists courier_name text not null default '',
  add column if not exists courier_phone text not null default '',
  add column if not exists driver_name text not null default '',
  add column if not exists driver_phone text not null default '',
  add column if not exists vehicle_reg text not null default '',
  add column if not exists tracking_note text not null default '',
  add column if not exists tracking_filled_at timestamptz,
  add column if not exists shipped_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists buyer_ack_at timestamptz,
  add column if not exists buyer_ack_token text not null default '',
  add column if not exists seller_payout_status text not null default 'pending',
  add column if not exists seller_payout_ref text not null default '',
  add column if not exists invoice_sent_at timestamptz;

create index if not exists market_orders_buyer_idx on market_orders (buyer_id, created_at desc);
create index if not exists market_orders_seller_idx on market_orders (seller_id, status, created_at desc);
create index if not exists market_orders_ack_idx on market_orders (buyer_ack_token) where buyer_ack_token <> '';

create table if not exists market_order_events (
  id text primary key default gen_random_uuid()::text,
  order_id text not null,
  kind text not null,
  message text not null default '',
  created_at timestamptz not null default now()
);

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('market_order', true, 'Mini shop order', 100)
on conflict (feature_key) do update set enabled = true;
