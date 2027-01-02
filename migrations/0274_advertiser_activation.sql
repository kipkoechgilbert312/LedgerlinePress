create table if not exists advertiser_profiles (user_id text primary key);
-- Advertiser activation: an account is active once its email is verified or an admin
-- approves it. An admin can also set an activation fee (premium accounts) that must be paid.
alter table advertiser_profiles add column if not exists activation_fee_cents bigint not null default 0;
alter table advertiser_profiles add column if not exists activation_paid_at timestamptz;
