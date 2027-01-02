-- Records which scheduler last ran the jobs (cloudflare trigger, cPanel/VPS cron, external service, GitHub Actions).
alter table cron_state add column if not exists last_tick_source text not null default '';
