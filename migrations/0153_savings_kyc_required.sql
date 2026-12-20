-- Optional KYC gate before opening locked savings accounts (desk toggle)
alter table savings_settings add column if not exists kyc_required boolean not null default false;
alter table savings_settings add column if not exists kyc_instructions text not null default '';
