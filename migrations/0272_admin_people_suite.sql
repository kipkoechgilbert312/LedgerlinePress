-- Admin People suite: custom topic catalogue and indexes for paged, searchable people lists.
-- Every statement is idempotent, so the migration is safe to re-run.

create table if not exists admin_topics (
  slug text primary key,
  label text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Cursor pagination over members, newest first.
create index if not exists profiles_created_user_idx on profiles (created_at desc, user_id desc);
create index if not exists profiles_role_idx on profiles (role);
create index if not exists profiles_account_type_idx on profiles (account_type);
create index if not exists profiles_application_status_idx on profiles (application_status);
create index if not exists profiles_lower_handle_idx on profiles (lower(handle));
create index if not exists profiles_lower_name_idx on profiles (lower(display_name));
create index if not exists user_lower_email_idx on "user" (lower(email));

create index if not exists support_tickets_status_updated_idx on support_tickets (status, updated_at desc);
create index if not exists notifications_user_created_idx on notifications (user_id, created_at desc);
create index if not exists admin_outbound_created_idx on admin_outbound_messages (created_at desc);
create index if not exists in_app_messages_thread_idx on in_app_messages (thread_id, created_at);
create index if not exists message_participants_user_idx on message_participants (user_id);

-- How many members each outbound message reached (shown in the sent log).
alter table admin_outbound_messages add column if not exists recipient_count integer not null default 0;
