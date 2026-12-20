-- Editorial labels on approved community updates, so a homepage section that shares a label
-- (section slug = label key) can show them. Idempotent.
create table if not exists community_update_labels (
  post_id text not null references social_posts (id) on delete cascade,
  label_key text not null,
  assigned_by text,
  assigned_at timestamptz not null default now(),
  primary key (post_id, label_key)
);
create index if not exists community_update_labels_label_idx on community_update_labels (label_key);
