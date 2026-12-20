-- Multi-network ads: AdSense, Adsterra, Propeller, custom HTML/JS — admin managed

alter table site_settings add column if not exists ad_networks_json text not null default '[]';
/*
  Array of:
  {
    "id": "adsterra-main",
    "name": "Adsterra",
    "provider": "adsterra" | "adsense" | "propeller" | "custom" | "house",
    "enabled": true,
    "headerScript": "<script>...</script>",
    "placements": {
      "home": "<div>...</div><script>...</script>",
      "story": "...",
      "rail": "...",
      "jobs": "...",
      "footer": "..."
    }
  }
*/
alter table site_settings add column if not exists ad_placement_home_network text not null default '';
alter table site_settings add column if not exists ad_placement_story_network text not null default '';
alter table site_settings add column if not exists ad_placement_rail_network text not null default '';
alter table site_settings add column if not exists ad_placement_jobs_network text not null default '';
alter table site_settings add column if not exists ad_placement_footer_network text not null default '';
