-- Employer dashboard completeness: company marketing, screening + anti-cheat,
-- interview panel email, career advice / CV services (premium), notifications

alter table profiles add column if not exists company_social_json text not null default '{}';
alter table profiles add column if not exists company_email text not null default '';
alter table profiles add column if not exists company_phone text not null default '';
alter table profiles add column if not exists offers_cv_services boolean not null default false;
alter table profiles add column if not exists cv_services_desc text not null default '';
alter table profiles add column if not exists employer_premium_until timestamptz;

create table if not exists employer_screening_questions (
  id text primary key default gen_random_uuid()::text,
  job_id text not null,
  company_id text not null,
  question text not null,
  sort_order int not null default 0,
  time_limit_seconds int not null default 120,
  expected_keywords text not null default '', -- optional soft check
  created_at timestamptz not null default now()
);
create index if not exists esq_job_idx on employer_screening_questions (job_id);

create table if not exists employer_screening_attempts (
  id text primary key default gen_random_uuid()::text,
  question_id text not null,
  job_id text not null,
  application_id text not null default '',
  seeker_id text not null,
  answer text not null default '',
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  time_taken_seconds int not null default 0,
  blur_count int not null default 0,
  focus_loss_ms int not null default 0,
  paste_count int not null default 0,
  tab_hidden_count int not null default 0,
  flagged boolean not null default false,
  flag_reasons text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists esa_job_seeker_idx on employer_screening_attempts (job_id, seeker_id);

create table if not exists employer_notifications (
  id text primary key default gen_random_uuid()::text,
  company_id text not null default '',
  seeker_id text not null default '',
  application_id text not null default '',
  kind text not null default 'status', -- shortlisted | rejected | interview | screening_flag | message
  channel text not null default 'email',
  subject text not null default '',
  body text not null default '',
  to_email text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists employer_career_posts (
  id text primary key default gen_random_uuid()::text,
  company_id text not null,
  title text not null,
  body text not null default '',
  status text not null default 'published',
  is_premium_slot boolean not null default false,
  show_on_homepage boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists employer_premium_orders (
  id text primary key default gen_random_uuid()::text,
  company_id text not null,
  product_key text not null, -- job_premium | cv_services | career_advice | employer_pro | resume_search
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  target_ref text not null default '',
  created_at timestamptz not null default now()
);

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('job_premium', true, 'Premium job listing', 100),
  ('employer_cv_services', true, 'Offer CV services badge', 100),
  ('employer_career_advice', true, 'Career advice post', 100),
  ('employer_pro', true, 'Employer Pro', 100),
  ('resume_search', true, 'Resume search', 100)
on conflict (feature_key) do update set enabled = true;

insert into feature_payment_methods (feature_key, method_code, method, enabled)
select k,
       case when m = 'mpesa_stk' then 'mpesa' else m end,
       m,
       true
from (values
  ('job_premium'),('employer_cv_services'),('employer_career_advice'),('employer_pro'),('resume_search')
) as f(k)
cross join (values ('mpesa_stk'),('wallet'),('paypal'),('bank'),('bybit'),('cashia')) as x(m)
on conflict do nothing;
