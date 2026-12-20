-- Reconcile affiliate tables created by an earlier version of the schema.
-- A legacy table is renamed to <name>_legacy only when it lacks a column the
-- canonical 0207 definition needs, so 0207 can create the correct table.
-- Data in legacy tables is kept, not deleted. Idempotent.
do $$
declare
  legacy record;
begin
  for legacy in
    select * from (values
      ('affiliates', 'contact_email'),
      ('affiliate_commission_rules', 'name'),
      ('affiliate_withdrawals', 'payout_method'),
      ('affiliate_audit_log', 'after_summary')
    ) as t(tbl, marker)
  loop
    if to_regclass('public.' || legacy.tbl) is not null
       and not exists (
         select 1 from information_schema.columns
         where table_schema = 'public' and table_name = legacy.tbl and column_name = legacy.marker
       )
       and to_regclass('public.' || legacy.tbl || '_legacy') is null then
      execute format('alter table %I rename to %I', legacy.tbl, legacy.tbl || '_legacy');
      raise notice 'renamed legacy table % to %_legacy', legacy.tbl, legacy.tbl;
    end if;
  end loop;
end $$;
