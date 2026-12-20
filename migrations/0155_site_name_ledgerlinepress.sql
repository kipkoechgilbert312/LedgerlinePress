-- Public brand defaults to LedgerlinePress (editable in Desk → Pages)
update site_settings
set site_name = 'LedgerlinePress'
where id = 1
  and (site_name is null or trim(site_name) = '' or lower(site_name) in ('ledgerline', 'ledger line'));
