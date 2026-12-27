alter table franchises add column if not exists archived boolean not null default false;
alter table articles add column if not exists franchise_publish_at timestamptz;
create table if not exists franchise_polls (id text primary key, question text not null, yes_label text not null, no_label text not null, active boolean not null default true, created_at timestamptz not null default now());
create table if not exists franchise_votes (poll_id text not null references franchise_polls(id), user_id text not null, choice int not null, primary key (poll_id, user_id));
