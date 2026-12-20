-- Open feed: comment replies, emoji reactions, photo tags + notifications
-- Sitewide min withdrawal with page exemptions
-- Manual payment methods + hardened proof uploads

-- Comment replies
alter table social_comments add column if not exists parent_id text not null default '';
create index if not exists social_comments_parent_idx on social_comments (post_id, parent_id);

-- Emoji reactions on posts and comments
create table if not exists social_emoji_reactions (
  id text primary key,
  target_type text not null, -- post | comment
  target_id text not null,
  user_id text not null,
  emoji text not null, -- e.g. 👍 ❤️ 😂 😮 😢 🔥
  created_at timestamptz not null default now(),
  unique (target_type, target_id, user_id, emoji)
);
create index if not exists social_emoji_target_idx on social_emoji_reactions (target_type, target_id);

-- Photo / people tags on posts
create table if not exists social_post_tags (
  id text primary key,
  post_id text not null,
  tagged_user_id text not null,
  tagged_by text not null,
  created_at timestamptz not null default now(),
  unique (post_id, tagged_user_id)
);
create index if not exists social_post_tags_user_idx on social_post_tags (tagged_user_id, created_at desc);

-- Notifications (friend request, tag, etc.)
create table if not exists user_notifications (
  id text primary key,
  user_id text not null,
  kind text not null, -- friend_request | tag | comment_reply | reaction | system
  title text not null default '',
  body text not null default '',
  href text not null default '',
  meta_json text not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists user_notifications_user_idx on user_notifications (user_id, created_at desc);

-- Sitewide min withdrawal + exemptions (e.g. sokohub skips min)
alter table site_settings add column if not exists min_withdrawal_cents int not null default 50000; -- 500 KES default
alter table site_settings add column if not exists min_withdrawal_exempt_pages text not null default 'sokohub,classifieds,market,minishop';
alter table site_settings add column if not exists manual_payment_mode boolean not null default false; -- when true, prefer manual methods sitewide
alter table site_settings add column if not exists manual_payment_only boolean not null default false; -- force manual only

-- Manual payment methods configured by LedgerlinePress
create table if not exists manual_payment_methods (
  id text primary key,
  code text not null unique, -- mpesa_till | mpesa_paybill | pochi | paypal | bank | bybit | cashia | bank_till | other
  label text not null,
  logo_url text not null default '',
  instructions text not null default '',
  account_label text not null default '', -- e.g. Till number
  account_value text not null default '',
  account_label_2 text not null default '', -- e.g. Account name
  account_value_2 text not null default '',
  enabled boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists manual_payment_proofs (
  id text primary key,
  user_id text not null,
  feature_key text not null default '',
  ref_id text not null default '',
  method_id text not null default '',
  method_code text not null default '',
  amount_cents int not null default 0,
  transaction_code text not null default '',
  proof_url text not null default '',
  proof_mime text not null default '',
  proof_bytes int not null default 0,
  payer_note text not null default '',
  status text not null default 'pending', -- pending | approved | rejected
  admin_note text not null default '',
  security_flags text not null default '', -- JSON of validation results
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text not null default ''
);
create index if not exists manual_pay_proofs_status_idx on manual_payment_proofs (status, created_at desc);
create index if not exists manual_pay_proofs_user_idx on manual_payment_proofs (user_id, created_at desc);

-- Seed common manual methods if empty (admin can edit values)
insert into manual_payment_methods (id, code, label, logo_url, instructions, account_label, sort_order)
select * from (values
  ('mpm_mpesa_till', 'mpesa_till', 'M-Pesa Till', '/payment-logos/mpesa.svg', 'Pay to the Till number below. Enter the M-Pesa confirmation code.', 'Till number', 10),
  ('mpm_mpesa_paybill', 'mpesa_paybill', 'M-Pesa Paybill', '/payment-logos/mpesa.svg', 'Paybill + account number. Keep the SMS confirmation.', 'Paybill', 20),
  ('mpm_pochi', 'pochi', 'Pochi la Biashara', '/payment-logos/mpesa.svg', 'Send to the business Pochi number shown.', 'Pochi number', 30),
  ('mpm_paypal', 'paypal', 'PayPal', '/payment-logos/paypal.svg', 'Send to the PayPal address. Include your order reference.', 'PayPal email', 40),
  ('mpm_bank', 'bank', 'Bank transfer', '/payment-logos/bank.svg', 'Transfer to the account below. Upload a clear bank receipt.', 'Account number', 50),
  ('mpm_bank_till', 'bank_till', 'Bank business till', '/payment-logos/bank.svg', 'Pay via bank business till / merchant code.', 'Till / merchant code', 60),
  ('mpm_bybit', 'bybit', 'Bybit', '/payment-logos/crypto.svg', 'Transfer only to the UID provided by LedgerlinePress.', 'Bybit UID', 70),
  ('mpm_cashia', 'cashia', 'Cashia', '/payment-logos/cashia.svg', 'Follow Cashia payment instructions for your order.', 'Cashia ID', 80)
) as v(id, code, label, logo_url, instructions, account_label, sort_order)
where not exists (select 1 from manual_payment_methods limit 1);
