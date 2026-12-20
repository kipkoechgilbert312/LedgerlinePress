-- Community Reporter administration: suspension and review trail.
alter table profiles add column if not exists community_reporter_suspended boolean not null default false;
alter table profiles add column if not exists community_reporter_suspended_reason text not null default '';

alter table community_reporter_submissions add column if not exists reviewed_by text not null default '';
alter table community_reporter_submissions add column if not exists reviewed_at timestamptz;
alter table community_reporter_submissions add column if not exists featured boolean not null default false;
alter table community_reporter_submissions add column if not exists reward_paid_at timestamptz;
alter table community_reporter_submissions add column if not exists payout_ref text not null default '';
