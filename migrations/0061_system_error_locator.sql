-- System-wide error locator: map stack frames to editable source files
alter table site_error_logs add column if not exists suspected_file text not null default '';
alter table site_error_logs add column if not exists suspected_line int;
alter table site_error_logs add column if not exists env text not null default 'client'; -- client | server | build
create index if not exists site_error_logs_unresolved_idx on site_error_logs (resolved, created_at desc);
