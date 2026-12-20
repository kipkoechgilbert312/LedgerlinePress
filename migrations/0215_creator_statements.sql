-- Creator statements: admin switch. Additive and idempotent.
alter table site_settings add column if not exists creator_statements_enabled boolean not null default true;
