-- ============================================================
-- 0053 Course learning: notes, timed exams, certificates
-- ============================================================

-- Extend courses with learning policy
alter table courses add column if not exists access_mode text not null default 'pay_first';
  -- pay_first | study_first (study_first = free to read notes; pay before exam/cert or as set)
alter table courses add column if not exists pass_percent int not null default 70;
alter table courses add column if not exists exam_time_minutes int not null default 30;
alter table courses add column if not exists certificate_enabled boolean not null default true;
alter table courses add column if not exists require_all_notes boolean not null default true;
alter table courses add column if not exists require_exam boolean not null default true;

-- Site-wide certificate branding (admin)
alter table site_settings add column if not exists certificate_issuer_name text not null default 'Ledgerline';
alter table site_settings add column if not exists certificate_stamp_text text not null default 'Ledgerline Press';
alter table site_settings add column if not exists certificate_stamp_url text not null default '';
alter table site_settings add column if not exists certificate_footer text not null default 'This certificate confirms successful completion of the course requirements.';

-- Course notes / lessons (ordered)
create table if not exists course_notes (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  title text not null,
  body_md text not null default '',
  sort_order int not null default 100,
  estimated_minutes int not null default 5,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists course_notes_course_idx on course_notes (course_id, sort_order);

-- Progress: note completed by user
create table if not exists course_note_progress (
  id text primary key default gen_random_uuid()::text,
  note_id text not null,
  course_id text not null,
  user_id text not null,
  completed_at timestamptz not null default now(),
  unique (note_id, user_id)
);
create index if not exists course_note_progress_user_idx on course_note_progress (user_id, course_id);

-- Exams (admin-created or system-generated flag)
create table if not exists course_exams (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  title text not null default 'Final exam',
  description text not null default '',
  time_minutes int not null default 30,
  pass_percent int not null default 70,
  is_system_generated boolean not null default false,
  published boolean not null default true,
  sort_order int not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists course_exam_questions (
  id text primary key default gen_random_uuid()::text,
  exam_id text not null,
  prompt text not null,
  choices_json text not null default '[]', -- JSON array of strings
  correct_index int not null default 0,
  points int not null default 1,
  sort_order int not null default 100
);
create index if not exists course_exam_questions_exam_idx on course_exam_questions (exam_id, sort_order);

-- Exam attempts (timed)
create table if not exists course_exam_attempts (
  id text primary key default gen_random_uuid()::text,
  exam_id text not null,
  course_id text not null,
  user_id text not null,
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  submitted_at timestamptz,
  answers_json text not null default '{}', -- { questionId: choiceIndex }
  score_percent numeric(5,2),
  passed boolean not null default false,
  status text not null default 'in_progress' -- in_progress | submitted | expired
);
create index if not exists course_exam_attempts_user_idx on course_exam_attempts (user_id, course_id, submitted_at desc);

-- Certificates issued
create table if not exists course_certificates (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  user_id text not null,
  exam_attempt_id text not null default '',
  certificate_code text not null unique,
  recipient_name text not null default '',
  course_title text not null default '',
  score_percent numeric(5,2) not null default 0,
  issuer_name text not null default 'Ledgerline',
  stamp_text text not null default 'Ledgerline Press',
  issued_at timestamptz not null default now(),
  unique (course_id, user_id)
);
create index if not exists course_certificates_code_idx on course_certificates (certificate_code);

-- Enrollment: track payment / access for pay_first vs study_first
alter table course_enrollments add column if not exists access_granted boolean not null default false;
alter table course_enrollments add column if not exists notes_completed boolean not null default false;
alter table course_enrollments add column if not exists exam_passed boolean not null default false;
alter table course_enrollments add column if not exists certificate_id text not null default '';
