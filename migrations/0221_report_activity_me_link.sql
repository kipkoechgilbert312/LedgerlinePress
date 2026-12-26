-- Report activity: removed from the top navbar, shown on the Me page (community group).
-- Idempotent.

update site_nav_links
set enabled = false
where href = '/report' and location in ('top', 'both');

insert into me_directory_links (id, group_key, label, href, summary, page_slug, sort_order, enabled)
values (
  'me_community_40_report_activity', 'community', 'Report activity', '/report',
  'Report scams, impersonation, harassment or copied content. No account needed.',
  '', 40, true
)
on conflict (id) do update set
  label = excluded.label,
  href = excluded.href,
  summary = excluded.summary,
  enabled = true;
