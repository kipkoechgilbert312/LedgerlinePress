-- ============================================================
-- 0060 Nested replies, room reactions, livescore settle, code fix log
-- ============================================================

-- Social comment parent for nested replies
alter table social_comments add column if not exists parent_id text not null default '';
create index if not exists social_comments_parent_idx on social_comments (post_id, parent_id);

-- Room message reactions & reply parent
alter table room_messages add column if not exists parent_id text not null default '';
alter table room_messages add column if not exists likes int not null default 0;

create table if not exists room_message_reactions (
  message_id text not null,
  user_id text not null,
  reaction text not null default 'like', -- like | love | fire | clap | laugh
  created_at timestamptz not null default now(),
  primary key (message_id, user_id, reaction)
);

-- Terms keys for rooms/feed
insert into feature_registry (key, label, description, enabled, premium, nav_show, footer_show, homepage_show, sort_order, icon, href, how_it_works_slug)
values
  ('open_feed', 'Open feed', 'Community open feed terms and guidelines.', true, false, false, true, false, 140, '💬', '/community', 'open_feed'),
  ('chatroom', 'Chat room', 'Community chat terms.', true, false, false, true, false, 141, '💭', '/rooms/chat', 'chatroom'),
  ('football_room', 'Football room', 'Football updates and prediction terms.', true, false, false, true, false, 142, '⚽', '/rooms/football', 'football_room')
on conflict (key) do nothing;

insert into feature_terms (feature_key, title, summary, body_md) values
('open_feed', 'Open feed terms', 'Be respectful. No spam, scams, or harassment. You can comment and reply on posts.',
E'## Open feed terms of use\n\n1. Treat others with respect.\n2. No scams, hate, or illegal content.\n3. You may like, comment, and reply to comments.\n4. Moderators may remove content that breaks these rules.\n5. Ledgerline is not responsible for user opinions.'),
('chatroom', 'Chat room terms', 'Moderated discussion. Stay on topic and civil.',
E'## Chat room terms\n\n1. Keep discussion civil and relevant.\n2. No spam or personal data sharing of others.\n3. Moderators may mute or remove messages.\n4. Read-only access may be available without predicting or posting if set by the platform.'),
('football_room', 'Football updates terms', 'Match talk, reactions, and optional paid predictions. Predictions are not gambling advice.',
E'## Football updates terms\n\n1. The room is for match discussion, reactions, comments, and replies.\n2. Paid predictions (where enabled) require sign-in and payment of the stated stake.\n3. Payouts follow published market rules after results are confirmed.\n4. Predictions are opinions and skill contests as configured — not financial advice.\n5. Live scores may be used to settle markets automatically when enabled.\n6. Respect other fans. No abuse.')
on conflict (feature_key) do nothing;

-- Livescore auto-settle settings
alter table site_settings add column if not exists livescore_auto_settle boolean not null default true;
alter table site_settings add column if not exists livescore_poll_minutes int not null default 5;

-- Code fix audit (admin editor saves)
create table if not exists admin_code_edits (
  id text primary key default gen_random_uuid()::text,
  admin_id text not null default '',
  file_path text not null,
  reason text not null default '',
  error_log_id text not null default '',
  bytes_written int not null default 0,
  created_at timestamptz not null default now()
);
