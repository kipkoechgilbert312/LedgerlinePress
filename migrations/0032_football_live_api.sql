-- Live scores API — admin-managed; default openfootball (no key) so scores work after deploy

alter table site_settings add column if not exists football_enabled boolean not null default true;
alter table site_settings add column if not exists football_api_provider text not null default 'openfootball';
alter table site_settings add column if not exists football_api_base_url text not null default 'https://raw.githubusercontent.com/openfootball/football.json/master';
alter table site_settings add column if not exists football_api_key text not null default '';
alter table site_settings add column if not exists football_api_host text not null default '';
alter table site_settings add column if not exists football_api_extra_headers text not null default '{}';
alter table site_settings add column if not exists football_cache_seconds int not null default 120;
alter table site_settings add column if not exists football_leagues text not null default '';
alter table site_settings add column if not exists football_show_on_home boolean not null default true;
alter table site_settings add column if not exists football_teams_json text not null default
  '[{"id":"liv","name":"Liverpool","short":"LIV"},{"id":"ars","name":"Arsenal","short":"ARS"},{"id":"mci","name":"Man City","short":"MCI"},{"id":"che","name":"Chelsea","short":"CHE"},{"id":"mnu","name":"Man Utd","short":"MUN"},{"id":"tot","name":"Tottenham","short":"TOT"},{"id":"bar","name":"Barcelona","short":"BAR"},{"id":"rma","name":"Real Madrid","short":"RMA"}]';

update site_settings set
  football_api_provider = coalesce(nullif(football_api_provider, ''), 'openfootball'),
  football_api_base_url = case
    when football_api_base_url is null or football_api_base_url = '' then 'https://raw.githubusercontent.com/openfootball/football.json/master'
    else football_api_base_url
  end
where id = 1;
