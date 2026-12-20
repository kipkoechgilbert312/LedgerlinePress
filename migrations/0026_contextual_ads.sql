-- Contextual / relevant ads by category and keywords

alter table site_settings add column if not exists contextual_ads_enabled boolean not null default true;
alter table site_settings add column if not exists contextual_ads_map text not null default '{}';
/*
  JSON map example:
  {
    "health": { "networkId": "adsterra-health", "placement": "story", "keywords": ["health","hospital","clinic","medical"] },
    "tech": { "networkId": "adsterra-tech", "placement": "story", "keywords": ["ict","software","developer","tech"] },
    "DEFAULT": { "networkId": "adsense-default", "placement": "story" }
  }
*/
alter table site_settings add column if not exists related_jobs_ads_enabled boolean not null default true;
alter table site_settings add column if not exists related_jobs_ads_limit int not null default 4;
alter table site_settings add column if not exists related_stories_in_ads boolean not null default true;
