-- Jobs board: companies, categories, cities, jobs, seekers, resumes, applications, interviews

alter table profiles add column if not exists job_role text not null default ''; -- employer | seeker | ''
alter table profiles add column if not exists company_name text not null default '';
alter table profiles add column if not exists company_website text not null default '';
alter table profiles add column if not exists company_logo text not null default '';
alter table profiles add column if not exists company_about text not null default '';
alter table profiles add column if not exists headline text not null default '';
alter table profiles add column if not exists city text not null default '';
alter table profiles add column if not exists country text not null default 'Kenya';
alter table profiles add column if not exists resume_url text not null default '';
alter table profiles add column if not exists resume_text text not null default '';
alter table profiles add column if not exists skills text not null default '';

create table if not exists job_categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  description text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists job_cities (
  id text primary key,
  slug text not null unique,
  name text not null,
  country text not null default 'Kenya',
  created_at timestamptz not null default now()
);

insert into job_categories (id, slug, name, sort_order) values
  ('jc-tech', 'technology', 'Technology', 1),
  ('jc-media', 'media', 'Media & Journalism', 2),
  ('jc-finance', 'finance', 'Finance', 3),
  ('jc-health', 'health', 'Health', 4),
  ('jc-education', 'education', 'Education', 5),
  ('jc-sales', 'sales', 'Sales & Marketing', 6),
  ('jc-admin', 'admin', 'Admin & Office', 7),
  ('jc-other', 'other', 'Other', 99)
on conflict (slug) do nothing;

insert into job_cities (id, slug, name, country) values
  ('city-nairobi', 'nairobi', 'Nairobi', 'Kenya'),
  ('city-mombasa', 'mombasa', 'Mombasa', 'Kenya'),
  ('city-kisumu', 'kisumu', 'Kisumu', 'Kenya'),
  ('city-nakuru', 'nakuru', 'Nakuru', 'Kenya'),
  ('city-eldoret', 'eldoret', 'Eldoret', 'Kenya'),
  ('city-remote', 'remote', 'Remote', 'Kenya')
on conflict (slug) do nothing;

create table if not exists jobs (
  id text primary key,
  company_id text not null,
  title text not null,
  slug text not null unique,
  description text not null,
  requirements text not null default '',
  category_id text,
  city_id text,
  employment_type text not null default 'full_time', -- full_time | part_time | contract | internship | remote
  salary_min int not null default 0,
  salary_max int not null default 0,
  currency text not null default 'KES',
  is_premium boolean not null default false,
  premium_until timestamptz,
  status text not null default 'draft', -- draft | published | closed
  seo_title text not null default '',
  seo_description text not null default '',
  views int not null default 0,
  application_count int not null default 0,
  deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists idx_jobs_status on jobs(status, published_at desc);
create index if not exists idx_jobs_company on jobs(company_id);
create index if not exists idx_jobs_category on jobs(category_id);
create index if not exists idx_jobs_city on jobs(city_id);

create table if not exists job_applications (
  id text primary key,
  job_id text not null references jobs(id) on delete cascade,
  seeker_id text not null,
  cover_letter text not null default '',
  resume_url text not null default '',
  resume_text text not null default '',
  status text not null default 'applied', -- applied | shortlisted | interview | offered | rejected | hired
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(job_id, seeker_id)
);

create index if not exists idx_job_apps_job on job_applications(job_id, created_at desc);
create index if not exists idx_job_apps_seeker on job_applications(seeker_id);

create table if not exists job_interviews (
  id text primary key,
  application_id text not null references job_applications(id) on delete cascade,
  job_id text not null,
  seeker_id text not null,
  company_id text not null,
  scheduled_at timestamptz not null,
  location text not null default '',
  meeting_url text not null default '',
  notes text not null default '',
  status text not null default 'scheduled', -- scheduled | completed | cancelled | no_show
  created_at timestamptz not null default now()
);

create index if not exists idx_interviews_company on job_interviews(company_id, scheduled_at);
create index if not exists idx_interviews_seeker on job_interviews(seeker_id, scheduled_at);

alter table site_settings add column if not exists jobs_enabled boolean not null default true;
alter table site_settings add column if not exists job_premium_price_cents int not null default 200000;
alter table site_settings add column if not exists job_premium_days int not null default 30;
