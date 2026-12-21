import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/sitemap/jobs.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        try {
          const { searchJobs } = await import("@/lib/news/jobs");
          const jobs = await searchJobs({ limit: 200 });
          const urls = (jobs || [])
            .filter((j: any) => j.slug)
            .map(
              (j: any) => `  <url>
    <loc>${origin}/jobs/${j.slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`,
            )
            .join("\n");
          const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/jobs</loc><changefreq>hourly</priority></url>
  <url><loc>${origin}/companies</loc><changefreq>daily</changefreq></url>
  <url><loc>${origin}/career-resources</loc><changefreq>weekly</changefreq></url>
  <url><loc>${origin}/careers</loc><changefreq>daily</changefreq></url>
${urls}
</urlset>`;
          // fix typo priority tag
          const fixed = xml.replace("<changefreq>hourly</priority>", "<changefreq>hourly</changefreq><priority>1.0</priority>");
          return new Response(fixed, {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
            },
          });
        } catch (e) {
          console.error("[sitemap/jobs.xml]", e);
          return new Response(
            `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
            { headers: { "Content-Type": "application/xml; charset=utf-8" } },
          );
        }
      },
    },
  },
});
