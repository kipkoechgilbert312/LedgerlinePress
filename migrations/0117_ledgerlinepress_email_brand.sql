-- Brand outbound email / display name as LedgerlinePress
alter table site_settings add column if not exists smtp_from_name text not null default 'LedgerlinePress';
update site_settings set smtp_from_name = 'LedgerlinePress'
 where id = 1 and (smtp_from_name is null or smtp_from_name = '' or smtp_from_name = 'Ledgerline' or smtp_from_name ilike 'ledgerline');
