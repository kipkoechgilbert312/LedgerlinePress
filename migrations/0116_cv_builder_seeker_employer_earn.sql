-- CV builder (premium templates), seeker dashboard, CV boost, top-CV review,
-- employer branding on listings, employer engagement earnings toggle

create table if not exists cv_templates (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  is_premium boolean not null default false,
  price_cents int not null default 0,
  preview_url text not null default '',
  structure_json text not null default '{}',
  sort_order int not null default 100,
  enabled boolean not null default true
);

insert into cv_templates (id, slug, name, is_premium, price_cents, sort_order) values
  ('cvt-classic', 'classic', 'Classic', false, 0, 10),
  ('cvt-modern', 'modern', 'Modern', false, 0, 20),
  ('cvt-executive', 'executive', 'Executive', true, 15000, 30),
  ('cvt-creative', 'creative', 'Creative', true, 12000, 40),
  ('cvt-tech', 'tech-pro', 'Tech Pro', true, 15000, 50),
  ('cvt-service', 'service-pro', 'Service Pro', true, 10000, 60)
on conflict (slug) do nothing;

create table if not exists user_cvs (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  title text not null default 'My CV',
  label text not null default 'General', -- IT CV, Customer Service CV, etc.
  template_id text not null default 'cvt-classic',
  content_json text not null default '{}',
  summary text not null default '',
  skills text not null default '',
  is_public boolean not null default true,
  boost_score double precision not null default 0,
  boost_until timestamptz,
  views int not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists user_cvs_label_idx on user_cvs (label, is_public, boost_score desc);
create index if not exists user_cvs_user_idx on user_cvs (user_id, updated_at desc);
create index if not exists user_cvs_search_idx on user_cvs (is_public, status, boost_until desc nulls last, boost_score desc);

create table if not exists cv_boost_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  cv_id text not null,
  amount_cents int not null default 0,
  days int not null default 7,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists top_cv_reviews (
  id text primary key default gen_random_uuid()::text,
  title text not null,
  label text not null default '',
  body_preview text not null default '', -- review-only excerpt
  hires_helped int not null default 0,
  price_cents int not null default 5000,
  enabled boolean not null default true,
  sort_order int not null default 100
);

insert into top_cv_reviews (id, title, label, body_preview, hires_helped, price_cents, sort_order) values
  ('tcr-it', 'High-performing IT CV structure', 'IT CV', 'Sections order, metrics language, and skills layout that recruiters shortlist.', 120, 5000, 10),
  ('tcr-cs', 'Customer service CV that gets interviews', 'Customer Service CV', 'Service metrics, soft skills framing, and achievement bullets.', 85, 4000, 20),
  ('tcr-grad', 'Graduate first-job CV', 'Graduate CV', 'Education-first layout and project highlights.', 200, 3000, 30)
on conflict do nothing;

create table if not exists top_cv_review_orders (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  review_id text not null,
  amount_cents int not null default 0,
  status text not null default 'pending',
  payment_ref text not null default '',
  created_at timestamptz not null default now()
);

-- Employer engagement earnings (LedgerlinePress toggle)
create table if not exists employer_earn_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default false,
  cents_per_job_view int not null default 0,
  cents_per_advice_view int not null default 0,
  cents_per_application int not null default 0,
  daily_cap_cents int not null default 50000,
  updated_at timestamptz not null default now()
);
insert into employer_earn_settings (id) values (1) on conflict do nothing;

create table if not exists employer_engagement_log (
  id text primary key default gen_random_uuid()::text,
  company_id text not null,
  kind text not null, -- job_view | advice_view | application
  ref_key text not null default '',
  amount_cents int not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists eel_dedupe on employer_engagement_log (company_id, kind, ref_key);

insert into feature_stk_enabled (feature_key, enabled, label, min_cents) values
  ('cv_boost', true, 'CV boost', 100),
  ('cv_template_premium', true, 'Premium CV template', 100),
  ('top_cv_review', true, 'Top CV review access', 100)
on conflict (feature_key) do update set enabled = true;

insert into feature_payment_methods (feature_key, method_code, method, enabled)
select k,
       case when m = 'mpesa_stk' then 'mpesa' else m end,
       m,
       true
from (values ('cv_boost'),('cv_template_premium'),('top_cv_review')) as f(k)
cross join (values ('mpesa_stk'),('wallet'),('paypal'),('bank')) as x(m)
on conflict do nothing;
