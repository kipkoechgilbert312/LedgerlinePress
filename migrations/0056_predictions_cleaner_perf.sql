-- ============================================================
-- 0056 Premium football predictions, cleaner settings, code version
-- ============================================================

create table if not exists football_predictions (
  id text primary key default gen_random_uuid()::text,
  author_id text not null default '',
  author_name text not null default 'Ledgerline',
  match_label text not null, -- e.g. Harambee Stars vs Opponent
  league text not null default '',
  kickoff_at timestamptz,
  home_team text not null default '',
  away_team text not null default '',
  prediction text not null default '', -- 1X2 / score / tips
  confidence int not null default 70, -- 0-100
  analysis_md text not null default '',
  is_premium boolean not null default true,
  price_cents int not null default 5000,
  status text not null default 'live', -- draft | live | settled | expired
  result text not null default '', -- won | lost | void | pending
  show_in_feed boolean not null default true,
  show_on_home boolean not null default true,
  show_on_football boolean not null default true,
  placements text not null default '["football","home","community"]',
  expires_at timestamptz,
  views int not null default 0,
  unlocks int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists fp_status_idx on football_predictions (status, kickoff_at desc);

create table if not exists prediction_unlocks (
  id text primary key default gen_random_uuid()::text,
  prediction_id text not null,
  user_id text not null,
  amount_cents int not null default 0,
  payment_method text not null default '',
  payment_ref text not null default '',
  created_at timestamptz not null default now(),
  unique (prediction_id, user_id)
);

-- Feature toggle
insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug, payment_required)
values ('predictions', 'Predictions', 'Premium football tips and match predictions.', true, true, true, true, true, 65, '⚽', '/predictions', 'predictions', true)
on conflict (key) do nothing;

insert into feature_terms (feature_key, title, summary, body_md) values
('predictions', 'How predictions work', 'View free tips or unlock premium match predictions. Pay with methods enabled by admin.',
E'## Football predictions\n\n- Free tips may show limited info.\n- Premium rows unlock after payment (M-Pesa STK or other methods admin enables).\n- Predictions are opinions, not betting advice. Ledgerline does not operate gambling.\n- Admin can enable/disable the whole feature and set placements (home, feed, football page).')
on conflict (feature_key) do nothing;

insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order) values
('nav_predictions', 'Predictions', '/predictions', 'top', 'predictions', true, 55),
('ft_predictions', 'Predictions', '/predictions', 'footer', 'predictions', true, 55)
on conflict (id) do nothing;

insert into feature_stk_enabled (feature_key, enabled, min_cents, label)
values ('predictions', true, 100, 'Unlock prediction')
on conflict (feature_key) do nothing;

insert into feature_payment_methods (feature_key, method_code, enabled)
select 'predictions', m.code, true from (values ('mpesa'),('paypal'),('paystack'),('flutterwave'),('bank')) as m(code)
on conflict do nothing;

insert into page_ad_settings (page_key, ads_enabled, label) values
('predictions', true, 'Predictions page')
on conflict (page_key) do nothing;

-- Cleaner / retention policy (admin-configurable; never deletes core users/stories by default)
create table if not exists cleaner_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default true,
  delete_temp_files boolean not null default true,
  delete_expired_ads boolean not null default true,
  delete_expired_classifieds boolean not null default true,
  delete_expired_predictions boolean not null default true,
  delete_old_notifications_days int not null default 90,
  delete_old_exam_attempts_days int not null default 180,
  archive_old_stories_days int not null default 0, -- 0 = never auto-delete stories
  last_run_at timestamptz,
  last_run_report text not null default ''
);

insert into cleaner_settings (id) values (1) on conflict (id) do nothing;

-- Code version stamp for "update available" on desk
alter table site_settings add column if not exists deployed_code_version text not null default '1.0.0';
alter table site_settings add column if not exists latest_code_version text not null default '1.0.0';
alter table site_settings add column if not exists update_available boolean not null default false;
alter table site_settings add column if not exists update_notes text not null default '';

-- Payment method logos (admin can override URLs)
create table if not exists payment_method_logos (
  code text primary key,
  label text not null,
  logo_url text not null default '',
  bg_class text not null default '', -- tailwind-ish hint
  brand_color text not null default '#111'
);

insert into payment_method_logos (code, label, logo_url, bg_class, brand_color) values
  ('mpesa', 'M-Pesa', '/payment-logos/mpesa.svg', 'bg-[#00A651]', '#00A651'),
  ('paypal', 'PayPal', '/payment-logos/paypal.svg', 'bg-[#003087]', '#003087'),
  ('paystack', 'Paystack', '/payment-logos/paystack.svg', 'bg-[#0BA4DB]', '#0BA4DB'),
  ('flutterwave', 'Flutterwave', '/payment-logos/flutterwave.svg', 'bg-[#F5A623]', '#F5A623'),
  ('stripe', 'Stripe', '/payment-logos/stripe.svg', 'bg-[#635BFF]', '#635BFF'),
  ('bank', 'Bank transfer', '/payment-logos/bank.svg', 'bg-slate-700', '#334155'),
  ('airtel_money', 'Airtel Money', '/payment-logos/airtel.svg', 'bg-[#ED1C24]', '#ED1C24'),
  ('usdt', 'USDT', '/payment-logos/usdt.svg', 'bg-[#26A17B]', '#26A17B')
on conflict (code) do nothing;
