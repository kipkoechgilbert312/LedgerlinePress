-- Multi-country payment gateways (admin keys + per-country availability)
alter table site_settings add column if not exists payment_gateways_json text not null default '[]';
alter table profiles add column if not exists country_code text not null default '';
alter table profiles add column if not exists preferred_currency text not null default '';

-- Seed common withdrawal method codes if table empty of them
insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order)
values
  (gen_random_uuid()::text, 'M-Pesa', 'mpesa', 0, 'Safaricom M-Pesa mobile money (Kenya, Tanzania, etc.)', '["phone","accountName"]', true, 10),
  (gen_random_uuid()::text, 'Airtel Money', 'airtel_money', 0, 'Airtel Money mobile wallet', '["phone","accountName"]', true, 20),
  (gen_random_uuid()::text, 'MTN MoMo', 'mtn_momo', 0, 'MTN Mobile Money', '["phone","accountName"]', true, 30),
  (gen_random_uuid()::text, 'Bank transfer', 'bank', 0, 'Local or international bank account', '["accountName","bankName","accountNumber","branch","swift"]', true, 40),
  (gen_random_uuid()::text, 'PayPal', 'paypal', 0, 'PayPal email for Payouts API', '["paypalEmail","accountName"]', true, 50),
  (gen_random_uuid()::text, 'Stripe', 'stripe', 0, 'Stripe Connect / bank payout (card regions)', '["accountName","stripeAccountId"]', true, 60),
  (gen_random_uuid()::text, 'Flutterwave', 'flutterwave', 0, 'Flutterwave transfers (Africa + global)', '["phone","accountName","bankCode","accountNumber"]', true, 70),
  (gen_random_uuid()::text, 'Paystack', 'paystack', 0, 'Paystack transfers (NG, GH, ZA, KE)', '["accountName","accountNumber","bankCode"]', true, 80),
  (gen_random_uuid()::text, 'Wise', 'wise', 0, 'Wise (TransferWise) email or account', '["email","accountName"]', true, 90),
  (gen_random_uuid()::text, 'USDT (crypto)', 'usdt', 0, 'USDT on TRC20 or ERC20', '["walletAddress","network"]', true, 100)
on conflict (code) do nothing;
