-- Paid-view anti-fraud, withdrawal methods, tags, social, scripts, cookie bar

alter table site_settings add column if not exists paid_view_min_seconds int not null default 15;
alter table site_settings add column if not exists paid_view_max_per_ip int not null default 3;
alter table site_settings add column if not exists paid_view_require_js boolean not null default true;
alter table site_settings add column if not exists paid_view_block_vpn boolean not null default true;
alter table site_settings add column if not exists paid_view_block_adblock boolean not null default true;
alter table site_settings add column if not exists recaptcha_site_key text not null default '';
alter table site_settings add column if not exists recaptcha_secret_key text not null default '';
alter table site_settings add column if not exists recaptcha_min_score real not null default 0.5;
alter table site_settings add column if not exists recaptcha_on_login boolean not null default false;
alter table site_settings add column if not exists recaptcha_on_register boolean not null default true;
alter table site_settings add column if not exists recaptcha_on_contact boolean not null default true;
alter table site_settings add column if not exists recaptcha_on_view boolean not null default false;
alter table site_settings add column if not exists cookie_bar_enabled boolean not null default true;
alter table site_settings add column if not exists cookie_bar_text text not null default 'We use cookies for analytics and ads. By continuing you accept our Privacy Policy.';
alter table site_settings add column if not exists custom_head_html text not null default '';
alter table site_settings add column if not exists custom_footer_html text not null default '';
alter table site_settings add column if not exists google_oauth_client_id text not null default '';
alter table site_settings add column if not exists google_oauth_client_secret text not null default '';
alter table site_settings add column if not exists facebook_app_id text not null default '';
alter table site_settings add column if not exists facebook_app_secret text not null default '';
alter table site_settings add column if not exists twitter_client_id text not null default '';
alter table site_settings add column if not exists twitter_client_secret text not null default '';
alter table site_settings add column if not exists mailchimp_api_key text not null default '';
alter table site_settings add column if not exists mailchimp_list_id text not null default '';
alter table site_settings add column if not exists whatsapp_share boolean not null default true;
alter table site_settings add column if not exists telegram_share boolean not null default true;

alter table profiles add column if not exists avatar_url text not null default '';
alter table profiles add column if not exists earnings_disabled boolean not null default false;

alter table articles add column if not exists tags text not null default '[]';

create table if not exists paid_view_log (
  id text primary key,
  article_id text not null,
  author_id text not null,
  visitor_key text not null,
  ip text not null default '',
  country text not null default '',
  dwell_seconds int not null default 0,
  amount_cents int not null default 0,
  blocked_reason text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_paid_view_ip_day on paid_view_log (ip, created_at);
create index if not exists idx_paid_view_article_visitor on paid_view_log (article_id, visitor_key, created_at);

create table if not exists withdrawal_methods (
  id text primary key,
  name text not null,
  code text not null unique,
  min_cents int not null default 1000,
  instructions text not null default '',
  fields_json text not null default '[]',
  enabled boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order) values
  ('wm-mpesa', 'M-Pesa', 'mpesa', 10000, 'Enter the M-Pesa name and phone (2547XXXXXXXX).', '["accountName","phone"]', true, 1),
  ('wm-paypal', 'PayPal', 'paypal', 20000, 'Enter your PayPal email.', '["accountName","paypalEmail"]', true, 2),
  ('wm-bank', 'Bank transfer', 'bank', 50000, 'Enter bank name, account name and number.', '["accountName","bankName","accountNumber","branch"]', true, 3),
  ('wm-usdt', 'USDT (crypto)', 'usdt', 30000, 'Enter network (TRC20/ERC20) and wallet address.', '["accountName","walletAddress","network"]', true, 4)
on conflict (code) do nothing;

-- Extend payouts status values usage: pending, approved, complete, cancelled
alter table payouts add column if not exists method_code text not null default '';
alter table payouts add column if not exists admin_note text not null default '';

create table if not exists tags (
  id text primary key,
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists article_tags (
  article_id text not null,
  tag_id text not null,
  primary key (article_id, tag_id)
);
