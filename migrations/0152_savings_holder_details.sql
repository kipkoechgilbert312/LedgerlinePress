-- Holder details captured when opening a locked savings account
alter table savings_accounts add column if not exists holder_name text not null default '';
alter table savings_accounts add column if not exists holder_phone text not null default '';
alter table savings_accounts add column if not exists payout_destination text not null default '';
alter table savings_accounts add column if not exists open_note text not null default '';
