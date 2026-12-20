-- Durable image storage for Cloudflare Workers / read-only filesystems.
-- Local disk still preferred when writable; DB is the reliable fallback.
create table if not exists media_uploads (
  id text primary key,
  user_id text not null,
  content_type text not null default 'image/jpeg',
  file_name text not null default 'image.jpg',
  byte_size int not null default 0,
  -- base64 payload (no data: prefix). Acceptable for hero/profile images up to max_upload_mb.
  data_b64 text not null,
  created_at timestamptz not null default now()
);

create index if not exists media_uploads_user_idx on media_uploads (user_id, created_at desc);

-- Authors may post jobs only when admin enables this (default off).
alter table site_settings add column if not exists authors_can_post_jobs boolean not null default false;
