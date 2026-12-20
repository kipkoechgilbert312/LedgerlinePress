-- ============================================================
-- 0054 Exam marking modes, redo with new questions, branding, page ads
-- ============================================================

-- Exam marking: auto | examiner
alter table course_exams add column if not exists marking_mode text not null default 'auto';
alter table course_exams add column if not exists shuffle_on_redo boolean not null default true;
alter table course_exams add column if not exists max_attempts int not null default 0; -- 0 = unlimited

alter table courses add column if not exists exam_marking_mode text not null default 'auto';
alter table courses add column if not exists exam_shuffle_on_redo boolean not null default true;

-- Examiner marking queue
alter table course_exam_attempts add column if not exists marking_status text not null default 'none';
  -- none | pending_review | marked
alter table course_exam_attempts add column if not exists examiner_note text not null default '';
alter table course_exam_attempts add column if not exists attempt_number int not null default 1;
alter table course_exam_attempts add column if not exists question_set_json text not null default '[]';
  -- ordered question ids used for this attempt (for shuffle/redo)

-- Notifications for fail / pass
create table if not exists user_notifications (
  id text primary key default gen_random_uuid()::text,
  user_id text not null,
  kind text not null default 'info', -- info | success | fail | exam
  title text not null default '',
  body text not null default '',
  href text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists user_notifications_user_idx on user_notifications (user_id, created_at desc);

-- Public byline branding (admin posts show as Ledgerline / custom)
alter table site_settings add column if not exists publisher_display_name text not null default 'Ledgerline';
alter table site_settings add column if not exists publisher_display_handle text not null default 'ledgerline';
alter table site_settings add column if not exists replace_admin_byline boolean not null default true;
alter table site_settings add column if not exists admin_byline_aliases text not null default 'admin,Administrator,Admin';

-- Per-page / per-feature ad toggles
create table if not exists page_ad_settings (
  page_key text primary key, -- home | classifieds | courses | directory | newsletter | space | how_it_works | learn | community | jobs | events | story | global
  ads_enabled boolean not null default true,
  label text not null default '',
  updated_at timestamptz not null default now()
);

insert into page_ad_settings (page_key, ads_enabled, label) values
  ('global', true, 'Site-wide default'),
  ('home', true, 'Homepage'),
  ('story', true, 'Article / story pages'),
  ('classifieds', true, 'Classifieds'),
  ('courses', true, 'Courses listing & detail'),
  ('learn', true, 'Course learning path'),
  ('directory', true, 'Directory'),
  ('newsletter', true, 'Newsletter'),
  ('space', true, 'Space request'),
  ('how_it_works', false, 'How it works guides'),
  ('community', true, 'Community feed'),
  ('jobs', true, 'Jobs'),
  ('events', true, 'Events'),
  ('certificate', false, 'Certificate page')
on conflict (page_key) do nothing;

-- Extra exam question bank for redo variants (optional bank separate from active exam)
create table if not exists course_exam_question_bank (
  id text primary key default gen_random_uuid()::text,
  course_id text not null,
  exam_id text not null default '',
  prompt text not null,
  choices_json text not null default '[]',
  correct_index int not null default 0,
  points int not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists course_exam_qbank_course_idx on course_exam_question_bank (course_id, active);
