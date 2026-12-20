import { createFileRoute } from "@tanstack/react-router";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export const Route = createFileRoute("/sitemap/jobs.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const head = { "Content-Type": "application/xml; charset=utf-8" };
        try {
          const { getSql } = await import("@/lib/db");
          const sql = await getSql();
          // Live jobs only (published, not expired, deadline not passed). Not capped at 100.
          const jobs = (await sql`
            select j.slug, coalesce(j.updated_at, j.published_at, j.created_at)::text as lastmod
            from jobs j
            where j.status = 'published'
              and coalesce(j.slug, '') <> ''
              and (j.expires_at is null or j.expires_at > now())
              and (j.deadline is null or j.deadline::date >= current_date)
            order by j.published_at desc nulls last
            limit 45000
          `) as { slug: string; lastmod: string | null }[];
          const hubs = ["/jobs", "/companies", "/career-resources", "/careers"]
            .map(
              (p) =>
                `  <url><loc>${esc(origin + p)}</loc><changefreq>${p === "/jobs" ? "hourly" : "daily"}</changefreq><priority>${p === "/jobs" ? "1.0" : "0.8"}</priority></url>`,
            )
            .join("\n");
          const urls = jobs
            .map(
              (j) =>
                `  <url><loc>${esc(`${origin}/jobs/${j.slug}`)}</loc>${j.lastmod ? `<lastmod>${String(j.lastmod).slice(0, 10)}</lastmod>` : ""}<changefreq>daily</changefreq><priority>0.8</priority></url>`,
            )
            .join("\n");
          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${hubs}\n${urls}\n</urlset>\n`;
          return new Response(xml, {
            headers: {
              ...head,
              "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
            },
          });
        } catch (e) {
          console.error("[sitemap/jobs.xml]", e);
          return new Response(
            `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
            { headers: head },
          );
        }
      },
    },
  },
});
