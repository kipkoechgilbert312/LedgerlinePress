-- Employer premium dashboard, auto shortlist/reject, job expiry

alter table site_settings add column if not exists employer_premium_enabled boolean not null default true;
alter table site_settings add column if not exists employer_premium_plans text not null default
  '[{"id":"month","label":"1 month","days":30,"priceCents":500000},{"id":"quarter","label":"3 months","days":90,"priceCents":1200000},{"id":"year","label":"12 months","days":365,"priceCents":4000000}]';
alter table site_settings add column if not exists job_default_expiry_days int not null default 30;
alter table site_settings add column if not exists job_near_expiry_days int not null default 7;
alter table site_settings add column if not exists auto_shortlist_enabled boolean not null default true;
alter table site_settings add column if not exists auto_shortlist_min_score int not null default 70;
alter table site_settings add column if not exists auto_reject_below_score int not null default 65;
alter table site_settings add column if not exists auto_reject_email_enabled boolean not null default true;
alter table site_settings add column if not exists auto_shortlist_email_enabled boolean not null default true;
alter table site_settings add column if not exists reject_email_template text not null default
  'Thank you for applying for {jobTitle}. After reviewing your profile against the role requirements, we have decided to proceed with candidates who more closely match the stated criteria. We wish you success in your job search.';
alter table site_settings add column if not exists shortlist_email_template text not null default
  'Good news — you have been shortlisted for {jobTitle}. Your application met the role requirements. The hiring team may contact you with next steps.';

alter table profiles add column if not exists employer_premium_until timestamptz;
alter table profiles add column if not exists employer_premium_plan text not null default '';

alter table jobs add column if not exists expires_at timestamptz;
-- backfill from deadline where set
update jobs set expires_at = deadline::timestamptz + interval '1 day' where expires_at is null and deadline is not null;

-- Align job_applications with richer statuses already used
alter table job_applications add column if not exists match_score int not null default 0;
alter table job_applications add column if not exists auto_decision text not null default ''; -- shortlisted | rejected | ''
alter table job_applications add column if not exists notified_at timestamptz;

create table if not exists employer_premium_orders (
  id text primary key,
  user_id text not null,
  plan_id text not null default '',
  plan_label text not null default '',
  days int not null default 30,
  amount_cents int not null default 0,
  currency text not null default 'KES',
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'cancelled')),
  payment_ref text not null default '',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
