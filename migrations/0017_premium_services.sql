-- Premium paid services (CV write-up, revamp, generation, other desk services)

create table if not exists premium_services (
  id text primary key,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  category text not null default 'career' check (category in (
    'career', 'writing', 'design', 'consulting', 'other'
  )),
  -- service_type: fixed product vs interactive cv_builder
  service_type text not null default 'order' check (service_type in (
    'order', 'cv_builder', 'cv_revamp'
  )),
  price_cents int not null default 0,
  currency text not null default 'KES',
  active boolean not null default true,
  featured boolean not null default false,
  sort_order int not null default 0,
  -- optional delivery notes for admin
  delivery_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists service_orders (
  id text primary key,
  service_id text not null references premium_services (id),
  user_id text,
  customer_name text not null default '',
  customer_email text not null default '',
  customer_phone text not null default '',
  -- free-text brief for human-fulfilled services
  brief text not null default '',
  -- structured payload for CV builder (JSON)
  payload jsonb not null default '{}',
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'draft' check (status in (
    'draft', 'pending_payment', 'paid', 'in_progress', 'delivered', 'cancelled', 'refunded'
  )),
  payment_method text not null default '',
  payment_ref text not null default '',
  -- unlock download after paid
  download_token text not null default '',
  admin_note text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists service_orders_status_idx on service_orders (status, created_at desc);
create index if not exists service_orders_user_idx on service_orders (user_id) where user_id is not null;
create index if not exists service_orders_token_idx on service_orders (download_token) where download_token <> '';

-- Seed starter services
insert into premium_services (id, slug, title, summary, body, category, service_type, price_cents, currency, featured, sort_order, delivery_note)
values
  (
    'svc-cv-builder',
    'cv-builder',
    'Professional CV builder',
    'Fill in your details, preview a clean professional CV, then pay to download — no watermark.',
    'Build a polished, ATS-friendly CV online. Preview the full layout free. Pay once to unlock PDF/print download with no watermark.',
    'career',
    'cv_builder',
    50000,
    'KES',
    true,
    10,
    'Instant download after payment'
  ),
  (
    'svc-cv-revamp',
    'cv-revamp',
    'CV rewrite & revamp',
    'Our desk rewrites and redesigns your existing CV for clarity and impact.',
    'Submit your current CV and goals. An editor restructures content, strengthens language, and returns a professional version. Typical turnaround 2–5 working days.',
    'career',
    'cv_revamp',
    250000,
    'KES',
    true,
    20,
    'Human delivery 2–5 days'
  ),
  (
    'svc-cover-letter',
    'cover-letter',
    'Cover letter writing',
    'A tailored cover letter matched to a role or sector.',
    'Provide the job description or target sector and your background. Receive a concise, professional cover letter.',
    'career',
    'order',
    150000,
    'KES',
    false,
    30,
    'Human delivery 1–3 days'
  ),
  (
    'svc-linkedin',
    'linkedin-profile',
    'LinkedIn profile polish',
    'Headline, about section, and experience bullets rewritten for clarity.',
    'Share your profile goals and current text. Receive rewritten sections you can paste into LinkedIn.',
    'career',
    'order',
    200000,
    'KES',
    false,
    40,
    'Human delivery 2–4 days'
  )
on conflict (id) do nothing;
