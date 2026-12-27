-- Reader reward policy: rates from the approved policy, and a monthly budget. Idempotent.
alter table site_settings add column if not exists reader_monthly_budget_cents bigint not null default 0;
update site_settings set reader_rate_read_cents = 10, reader_rate_share_cents = 50 where id = 1;
