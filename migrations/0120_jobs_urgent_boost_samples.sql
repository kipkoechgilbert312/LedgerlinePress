-- Urgent / boost flags
alter table jobs add column if not exists is_urgent boolean not null default false;
alter table jobs add column if not exists is_boosted boolean not null default false;
alter table jobs add column if not exists boost_until timestamptz;
alter table jobs add column if not exists expires_at timestamptz;
alter table jobs add column if not exists application_deadline date;
alter table jobs add column if not exists skills text not null default '';

update jobs
set status = 'expired'
where status = 'published'
  and expires_at is not null
  and expires_at < now();

-- Extra categories (safe)
insert into job_categories (id, slug, name, sort_order) values
  ('jc-data', 'data-analytics', 'Data & Analytics', 10),
  ('jc-devops', 'devops-cloud', 'DevOps & Cloud', 11),
  ('jc-hr', 'human-resources', 'Human Resources', 12),
  ('jc-marketing', 'marketing', 'Marketing', 13),
  ('jc-healthcare', 'healthcare', 'Healthcare', 14)
on conflict (slug) do nothing;

-- Sample employer
insert into profiles (user_id, display_name, handle, role, job_role, account_type, company_name, company_website, company_about, application_status)
values (
  'sample-employer-ledgerline',
  'Ledgerline Sample Employer',
  'sample-employer',
  'employer',
  'employer',
  'employer',
  'Ledgerline Sample Co',
  'https://ledgerline.press',
  'Demo employer for CareerBridge sample listings.',
  'approved'
)
on conflict (user_id) do update set
  company_name = excluded.company_name,
  job_role = 'employer',
  account_type = 'employer',
  role = 'employer';

-- 10 sample jobs
insert into jobs (
  id, company_id, title, slug, description, requirements, category_id, city_id,
  employment_type, salary_min, salary_max, currency, is_premium, is_urgent, is_boosted,
  status, deadline, application_deadline, expires_at, skills, published_at, created_at, updated_at
) values
(
  'job-sample-01', 'sample-employer-ledgerline', 'Backend Developer', 'backend-developer-sample01',
  'Build APIs and services for high-traffic products across East Africa.',
  '3+ years Node.js or Python, PostgreSQL, REST/GraphQL.',
  'jc-tech', 'city-nairobi', 'full_time', 180000, 280000, 'KES', false, false, false,
  'published', current_date + 45, current_date + 45, now() + interval '45 days',
  'Node.js, PostgreSQL, REST', now() - interval '3 days', now(), now()
),
(
  'job-sample-02', 'sample-employer-ledgerline', 'Security Engineer', 'security-engineer-sample02',
  'Protect infrastructure and applications. Threat modelling and incident response.',
  'Experience with cloud security, Python, AWS or GCP.',
  'jc-devops', 'city-nairobi', 'full_time', 220000, 350000, 'KES', true, true, true,
  'published', current_date + 30, current_date + 30, now() + interval '30 days',
  'Python, AWS, Cybersecurity', now() - interval '1 day', now(), now()
),
(
  'job-sample-03', 'sample-employer-ledgerline', 'Machine Learning Engineer', 'ml-engineer-sample03',
  'Ship ML models into production products used by millions.',
  'Python, SQL, model deployment experience.',
  'jc-data', 'city-remote', 'full_time', 250000, 400000, 'KES', true, false, true,
  'published', current_date + 60, current_date + 60, now() + interval '60 days',
  'Python, SQL, AWS', now() - interval '5 days', now(), now()
),
(
  'job-sample-04', 'sample-employer-ledgerline', 'Product Designer', 'product-designer-sample04',
  'Design mobile-first experiences for news and jobs products.',
  'Portfolio required. Figma, user research.',
  'jc-tech', 'city-nairobi', 'full_time', 150000, 220000, 'KES', false, false, false,
  'published', current_date + 40, current_date + 40, now() + interval '40 days',
  'Figma, UX, UI', now() - interval '2 days', now(), now()
),
(
  'job-sample-05', 'sample-employer-ledgerline', 'HR Business Partner', 'hr-bp-sample05',
  'Partner with teams on hiring, performance, and culture.',
  '5+ years HR generalist experience in Kenya.',
  'jc-hr', 'city-nairobi', 'full_time', 140000, 200000, 'KES', false, false, false,
  'published', current_date + 35, current_date + 35, now() + interval '35 days',
  'HR, Recruitment', now() - interval '4 days', now(), now()
),
(
  'job-sample-06', 'sample-employer-ledgerline', 'Digital Marketing Lead', 'digital-marketing-sample06',
  'Own growth campaigns across search, social, and partnerships.',
  'Proven performance marketing results.',
  'jc-marketing', 'city-mombasa', 'full_time', 120000, 180000, 'KES', false, true, false,
  'published', current_date + 25, current_date + 25, now() + interval '25 days',
  'SEO, Meta Ads, Analytics', now() - interval '6 days', now(), now()
),
(
  'job-sample-07', 'sample-employer-ledgerline', 'Finance Analyst', 'finance-analyst-sample07',
  'Reporting, forecasting, and partnership with operations.',
  'CPA or ACCA progress, strong Excel.',
  'jc-finance', 'city-nairobi', 'full_time', 100000, 160000, 'KES', false, false, false,
  'published', current_date + 50, current_date + 50, now() + interval '50 days',
  'Excel, IFRS, FP&A', now() - interval '7 days', now(), now()
),
(
  'job-sample-08', 'sample-employer-ledgerline', 'Registered Nurse — Outpatient', 'nurse-outpatient-sample08',
  'Deliver outpatient care in a busy clinic setting.',
  'Valid Nursing Council registration.',
  'jc-healthcare', 'city-kisumu', 'full_time', 80000, 120000, 'KES', false, false, false,
  'published', current_date + 20, current_date + 20, now() + interval '20 days',
  'Nursing, Triage', now() - interval '8 days', now(), now()
),
(
  'job-sample-09', 'sample-employer-ledgerline', 'Secondary School Teacher — STEM', 'teacher-stem-sample09',
  'Teach mathematics and sciences to secondary learners.',
  'TSC registration preferred.',
  'jc-education', 'city-nakuru', 'full_time', 70000, 110000, 'KES', false, false, false,
  'published', current_date + 55, current_date + 55, now() + interval '55 days',
  'Teaching, STEM', now() - interval '10 days', now(), now()
),
(
  'job-sample-10', 'sample-employer-ledgerline', 'DevOps Engineer (Contract)', 'devops-contract-sample10',
  'Improve CI/CD, observability, and cloud cost controls.',
  'Kubernetes, Terraform, on-call experience.',
  'jc-devops', 'city-remote', 'contract', 200000, 320000, 'KES', true, true, true,
  'published', current_date + 14, current_date + 14, now() + interval '14 days',
  'Kubernetes, Terraform, AWS', now(), now(), now()
)
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  status = 'published',
  is_urgent = excluded.is_urgent,
  is_boosted = excluded.is_boosted,
  is_premium = excluded.is_premium,
  salary_min = excluded.salary_min,
  salary_max = excluded.salary_max,
  expires_at = excluded.expires_at,
  deadline = excluded.deadline,
  skills = excluded.skills,
  updated_at = now();
