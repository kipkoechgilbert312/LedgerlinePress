-- Allow payroll statuses used by admin workflow
alter table payouts add column if not exists admin_note text not null default '';
alter table payouts add column if not exists method_code text not null default '';

-- Drop old check constraint (name varies by PG version / creation order)
do $$
declare
  r record;
begin
  for r in
    select conname
    from pg_constraint
    where conrelid = 'payouts'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table payouts drop constraint if exists %I', r.conname);
  end loop;
end $$;

-- status values: scheduled | pending | approved | processing | paid | complete | held | failed | cancelled
alter table payouts drop constraint if exists payouts_status_check;
alter table payouts add constraint payouts_status_check
  check (status in (
    'scheduled', 'pending', 'approved', 'processing', 'paid', 'complete', 'held', 'failed', 'cancelled'
  ));
