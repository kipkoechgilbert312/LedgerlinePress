-- HR suite gaps: job skills/types, applicant kanban meta, notification templates,
-- Twilio/WhatsApp/OpenAI/n8n settings, 2FA, theme (dark/RTL/fonts), landing toggle

create table if not exists job_skills (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  category text not null default '',
  enabled boolean not null default true,
  sort_order int not null default 100
);
insert into job_skills (id, slug, name, category, sort_order) values
  ('js-js','javascript','JavaScript','tech',10),
  ('js-py','python','Python','tech',20),
  ('js-react','react','React','tech',30),
  ('js-sql','sql','SQL','tech',40),
  ('js-cs','customer-service','Customer Service','service',50),
  ('js-sales','sales','Sales','sales',60),
  ('js-excel','excel','Excel','office',70),
  ('js-lead','leadership','Leadership','soft',80)
on conflict (slug) do nothing;

create table if not exists job_skill_links (
  job_id text not null,
  skill_id text not null,
  primary key (job_id, skill_id)
);

create table if not exists job_types (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  enabled boolean not null default true,
  sort_order int not null default 100
);
insert into job_types (id, slug, name, sort_order) values
  ('jt-ft','full_time','Full time',10),
  ('jt-pt','part_time','Part time',20),
  ('jt-ct','contract','Contract',30),
  ('jt-in','internship','Internship',40),
  ('jt-rm','remote','Remote',50)
on conflict (slug) do nothing;

-- Kanban column override (defaults map from application status)
alter table job_applications add column if not exists kanban_column text not null default '';
alter table job_applications add column if not exists kanban_order int not null default 0;

-- Email / SMS notification templates
create table if not exists notification_templates (
  id text primary key default gen_random_uuid()::text,
  channel text not null default 'email', -- email | sms | whatsapp
  template_key text not null,
  name text not null,
  subject text not null default '',
  body text not null default '',
  enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (channel, template_key)
);
insert into notification_templates (id, channel, template_key, name, subject, body) values
  ('nt-app-short','email','applicant_shortlisted','Applicant shortlisted','LedgerlinePress: You were shortlisted','Hello {{name}},\n\nYou were shortlisted for {{job}} at {{company}}.\n\n— From LedgerlinePress'),
  ('nt-app-rej','email','applicant_rejected','Applicant not selected','LedgerlinePress: Application update','Hello {{name}},\n\nThank you for applying to {{job}} at {{company}}. You did not meet the requirements at this time.\n\n— From LedgerlinePress'),
  ('nt-app-int','email','applicant_interview','Interview invitation','LedgerlinePress: Interview invitation','Hello {{name}},\n\nInterview for {{job}} at {{company}} on {{when}}.\n{{note}}\n\n— From LedgerlinePress'),
  ('nt-sms-otp','sms','security_otp','Security OTP','','LedgerlinePress code: {{code}}. Valid 10 minutes.'),
  ('nt-wa-short','whatsapp','applicant_shortlisted','WA shortlisted','','LedgerlinePress: You were shortlisted for {{job}} at {{company}}.')
on conflict (channel, template_key) do nothing;

-- Integrations (secrets in env preferred; flags + public ids here)
create table if not exists integration_settings (
  id int primary key default 1 check (id = 1),
  recaptcha_enabled boolean not null default false,
  recaptcha_site_key text not null default '',
  twilio_enabled boolean not null default false,
  twilio_from_number text not null default '',
  whatsapp_enabled boolean not null default false,
  whatsapp_from text not null default '',
  openai_enabled boolean not null default false,
  openai_model text not null default 'gpt-4o-mini',
  n8n_enabled boolean not null default false,
  n8n_webhook_url text not null default '',
  landing_page_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into integration_settings (id) values (1) on conflict do nothing;
-- Secrets: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, OPENAI_API_KEY, RECAPTCHA_SECRET_KEY in env

-- Theme / appearance
create table if not exists theme_settings (
  id int primary key default 1 check (id = 1),
  mode text not null default 'light', -- light | dark | system
  primary_color text not null default '#8B0000',
  font_style text not null default 'serif', -- serif | sans | mono
  rtl boolean not null default false,
  multi_language boolean not null default false,
  default_locale text not null default 'en',
  updated_at timestamptz not null default now()
);
insert into theme_settings (id) values (1) on conflict do nothing;

-- 2FA
alter table profiles add column if not exists totp_secret text not null default '';
alter table profiles add column if not exists totp_enabled boolean not null default false;
alter table profiles add column if not exists totp_backup_codes text not null default '[]';

-- Simple reports cache
create table if not exists employer_reports (
  id text primary key default gen_random_uuid()::text,
  company_id text not null,
  report_key text not null, -- applications_by_status | jobs_summary
  payload_json text not null default '{}',
  created_at timestamptz not null default now()
);
