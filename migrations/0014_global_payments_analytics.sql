-- Global writers, country analytics, admin receiving accounts, expanded payment methods

-- Profile country
alter table profiles add column if not exists country_code text not null default '';
alter table profiles add column if not exists country_name text not null default '';
create index if not exists profiles_country_idx on profiles (country_code) where country_code <> '';

-- Expand payment_method check conceptually (text already flexible)
-- Admin-defined allowed withdrawal methods (JSON array of method keys)
alter table site_settings add column if not exists allowed_withdrawal_methods text not null default '["mpesa","bank","paypal"]';

-- Admin receiving accounts (for sponsorships, claims, float source)
alter table site_settings add column if not exists receiving_mpesa_till text not null default '';
alter table site_settings add column if not exists receiving_mpesa_paybill text not null default '';
alter table site_settings add column if not exists receiving_mpesa_paybill_account text not null default '';
alter table site_settings add column if not exists receiving_mpesa_phone text not null default '';
alter table site_settings add column if not exists receiving_bank_name text not null default '';
alter table site_settings add column if not exists receiving_bank_account_name text not null default '';
alter table site_settings add column if not exists receiving_bank_account_number text not null default '';
alter table site_settings add column if not exists receiving_bank_branch text not null default '';
alter table site_settings add column if not exists receiving_paypal_email text not null default '';
alter table site_settings add column if not exists receiving_notes text not null default '';

-- Auto-payout rail preference when multiple methods exist
alter table site_settings add column if not exists auto_payout_prefer text not null default 'mpesa'; -- mpesa | bank | paypal | user_choice

-- Extra analytics slots (beyond GA/GTM already present)
alter table site_settings add column if not exists analytics_custom_head text not null default '';
alter table site_settings add column if not exists analytics_custom_body text not null default '';
alter table site_settings add column if not exists facebook_pixel_id text not null default '';
alter table site_settings add column if not exists clarity_project_id text not null default '';

-- Country stats helper view (optional, for admin)
-- Counts maintained via queries rather than triggers for simplicity
