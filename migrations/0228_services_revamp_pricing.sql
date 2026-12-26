-- Premium services: admin-managed copy, highlights, discounts; CV revamp order files.
-- Idempotent.

alter table premium_services add column if not exists highlights text not null default '';
alter table premium_services add column if not exists discount_percent int not null default 0;
alter table premium_services add column if not exists discount_label text not null default '';
alter table premium_services add column if not exists discount_ends_at timestamptz;

-- Files a customer submits for an order (CV revamp). Only accepted after payment.
create table if not exists service_order_files (
  id text primary key,
  order_id text not null references service_orders (id) on delete cascade,
  filename text not null,
  mime text not null,
  size_bytes int not null default 0,
  data_base64 text not null,
  created_at timestamptz not null default now()
);
create index if not exists service_order_files_order_idx on service_order_files (order_id);

-- Replace boilerplate copy (one-line summaries, body = title) with professional descriptions.
update premium_services set
  summary = 'A recruiter spends seconds on each CV. Present your experience with confidence, in a clean and professional format.',
  body = $b$A recruiter spends seconds on each CV. Our professional CV builder turns your experience, projects and education into a clean, ATS-friendly document that presents you with confidence.

What you get
- A guided builder for personal details, experience, education, skills, certifications and projects
- A live preview of a modern, professional layout before you pay
- A downloadable PDF with no watermark after payment
- Wording suggestions to help you describe your achievements

How it works
1. Fill in your details and preview your CV for free.
2. Pay once to unlock the clean PDF download.
3. Download instantly and apply with confidence.$b$,
  highlights = $h$Guided builder with live preview
ATS-friendly professional layout
PDF download with no watermark
Instant download after payment$h$
where service_type = 'cv_builder'
  and (body = '' or body = title or summary like 'Build a professional CV online%');

update premium_services set
  summary = 'Already applying with no replies? Send your current CV and our career writers will rewrite it into a sharp, results-focused document.',
  body = $b$Already have a CV that is not getting interviews? Send us your current CV and our career writers will rewrite and revamp it into a sharp, results-focused document that matches the roles you want.

What is included
- A full rewrite of your profile summary and achievements, in strong action language
- Restructuring for clarity, with your most relevant experience first
- Keyword alignment for applicant tracking systems (ATS)
- A professionally designed, editable CV delivered as a PDF and a Word file

How it works
1. Place your order and pay securely with M-Pesa.
2. Once payment is confirmed, upload your current CV (PDF or Word).
3. Our writers deliver your revamped CV to your email.$b$,
  highlights = $h$Full rewrite in strong action language
ATS keyword alignment
Editable PDF and Word files
Delivered to your email$h$
where service_type = 'cv_revamp'
  and (body = '' or body = title or summary like 'Build a professional CV online%');

update premium_services set
  summary = 'A professionally written service from our desk, delivered with care and attention to detail.',
  body = $b$This professional service is delivered by our desk with clear communication at every step.

How it works
1. Place your order and pay securely.
2. Share the details we need.
3. We deliver your finished work to your email.$b$
where service_type = 'order'
  and (body = '' or body = title or summary like 'Build a professional CV online%');
