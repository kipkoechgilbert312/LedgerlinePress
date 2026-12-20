-- Screening integrity: one answer per application+question; helpful indexes
create unique index if not exists employer_screening_attempts_app_question_uidx
  on employer_screening_attempts (application_id, question_id)
  where application_id is not null and application_id <> '';

create index if not exists employer_screening_attempts_job_flagged_idx
  on employer_screening_attempts (job_id, flagged);

create index if not exists employer_screening_questions_job_idx
  on employer_screening_questions (job_id);

create index if not exists employer_screening_questions_company_idx
  on employer_screening_questions (company_id);
