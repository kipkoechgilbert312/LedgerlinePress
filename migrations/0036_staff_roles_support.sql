-- Expanded staff roles + support tickets / escalations

-- Drop old role check and widen allowed roles
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'profiles'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table profiles drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check check (role in (
  'subscriber', 'author', 'editor', 'admin', 'super_admin',
  'accountant', 'support', 'technical', 'marketer'
));

-- Optional duty notes per staff member
alter table profiles add column if not exists staff_title text not null default '';
alter table profiles add column if not exists staff_duties text not null default '';
alter table profiles add column if not exists staff_department text not null default '';

-- Support / customer-care tickets
create table if not exists support_tickets (
  id text primary key,
  user_id text, -- member who needs help (nullable for anonymous)
  email text not null default '',
  subject text not null,
  body text not null default '',
  category text not null default 'general', -- registration | payment | account | technical | other
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'waiting_customer', 'escalated', 'resolved', 'closed')),
  priority text not null default 'normal'
    check (priority in ('low', 'normal', 'high', 'urgent')),
  assigned_to text, -- staff user_id
  escalated_to text, -- department: technical | accountant | admin | editor | marketer
  escalation_note text not null default '',
  resolution text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_tickets_status_idx on support_tickets (status, updated_at desc);
create index if not exists support_tickets_assigned_idx on support_tickets (assigned_to, status);

create table if not exists support_ticket_messages (
  id text primary key,
  ticket_id text not null references support_tickets(id) on delete cascade,
  author_id text,
  author_role text not null default 'customer', -- customer | support | technical | accountant | admin | system
  body text not null,
  is_internal boolean not null default false, -- internal notes not shown to customer
  created_at timestamptz not null default now()
);

create index if not exists support_ticket_messages_ticket_idx on support_ticket_messages (ticket_id, created_at);

-- Allow invites for all staff roles
do $$
declare r record;
begin
  for r in
    select conname from pg_constraint
    where conrelid = 'invites'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table invites drop constraint if exists %I', r.conname);
  end loop;
exception when undefined_table then null;
end $$;

alter table invites drop constraint if exists invites_role_check;
alter table invites add constraint invites_role_check check (role in (
  'author', 'editor', 'admin', 'super_admin', 'accountant', 'support', 'technical', 'marketer'
));
