# SEO roadmap status (code audit; live site not checked)
1 Audit: code only. Live responses, mobile speed and Search Console status still to check.
2 Technical: done in code earlier. Open: Core Web Vitals measurement, image filenames, pagination.
3 News/Discover: sitemap and article data exist; validate with Google's tools on the live site.
4 Content: author tips, review flag, editorial calendar by topic.
5 Sharing: previews, tracked links, captions. Test previews on each network.
6 Services: basic metadata on listed and slug pages; admin overrides in Page rules (pages using pageHead only; noindex works on any path).
7 Analytics: page check, topic and author breakdowns. Device and geography are not tracked. Connect Search Console and Bing.
8 Authority: partnerships, research and expert contributions are team work.
Run migrations 0246 and 0247.

Update: article image uploads keep a readable file name (S3 storage only; do not use private names).
Filtered views are noindex; no numbered list pages were found. Device and country counts added
(country needs Cloudflare or Vercel). Page rules now also cover /jobs, /events and /recipes.
Run migration 0248.
Added: partner tracker, outreach email links and research notes with job-advert totals (Desk > SEO). Run migration 0249.
