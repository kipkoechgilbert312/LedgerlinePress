-- Candidate party colours + phone-based double-vote protection
alter table election_poll_options add column if not exists party_color text not null default '';
alter table election_poll_votes add column if not exists voter_phone text not null default '';

create unique index if not exists election_poll_votes_phone_idx
  on election_poll_votes (poll_id, voter_phone)
  where voter_phone <> '';
