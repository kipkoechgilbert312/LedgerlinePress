-- Job CV matching, cover letters, currency FX, country payment routing

alter table site_settings add column if not exists cv_builder_free boolean not null default false;
alter table site_settings add column if not exists cover_letter_enabled boolean not null default true;
alter table site_settings add column if not exists cover_letter_free boolean not null default false;
alter table site_settings add column if not exists cover_letter_price_cents int not null default 150000;
alter table site_settings add column if not exists job_cv_popup_enabled boolean not null default true;
alter table site_settings add column if not exists job_cv_popup_text text not null default
  'Interested in this role? Build or revamp a professional CV on Ledgerline to strengthen your application.';
alter table site_settings add column if not exists cv_match_apply_min int not null default 70;
alter table site_settings add column if not exists cv_match_revamp_below int not null default 65;
alter table site_settings add column if not exists require_paid_cv_to_apply boolean not null default true;
alter table site_settings add column if not exists fx_base_currency text not null default 'KES';
alter table site_settings add column if not exists fx_api_url text not null default 'https://open.er-api.com/v6/latest/KES';
alter table site_settings add column if not exists country_payment_map text not null default
  '{"KE":["mpesa","paypal","bank"],"US":["paypal","bank"],"GB":["paypal","bank"],"DEFAULT":["paypal","bank"]}';

create table if not exists cover_letters (
  id text primary key,
  user_id text,
  title text not null default 'Cover letter',
  body text not null default '',
  target_role text not null default '',
  company text not null default '',
  paid boolean not null default false,
  order_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists job_applications (
  id text primary key,
  job_id text not null,
  user_id text,
  applicant_name text not null default '',
  applicant_email text not null default '',
  cv_order_id text,
  cover_letter_id text,
  match_score int not null default 0,
  match_detail jsonb not null default '{}',
  status text not null default 'draft' check (status in (
    'draft', 'pending_payment', 'submitted', 'withdrawn', 'rejected'
  )),
  paid_cv boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  submitted_at timestamptz
);

create index if not exists job_applications_job_idx on job_applications (job_id, created_at desc);
create table if not exists fx_rates_cache (
  id int primary key default 1 check (id = 1),
  base text not null default 'KES',
  rates jsonb not null default '{}',
  fetched_at timestamptz
);
