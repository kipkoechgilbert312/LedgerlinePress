-- 0062 SQL error reporting uses existing site_error_logs columns (suspected_file, meta_json).
-- No schema change required if 0061 already applied.
select 1;
