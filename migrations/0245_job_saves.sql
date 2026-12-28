-- Saved jobs (readers' own bookmarks of job listings). Owner-scoped; removed with the job.
create table if not exists job_saves (
  user_id text not null,
  job_id text not null references jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);
create index if not exists job_saves_user_idx on job_saves (user_id, created_at desc);
