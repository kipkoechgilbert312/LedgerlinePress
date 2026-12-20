import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
  GET: async () => {
    const sql = await getSql();
    const settings = await sql`select site_name, tagline from site_settings where id = 1`;
    const site = String(settings[0]?.site_name || "Ledgerline");
    const tagline = String(settings[0]?.tagline || "");
    const base = (process.env.BETTER_AUTH_URL || process.env.SITE_URL || "").replace(/\/$/, "") || "https://www.ledgerlinepress.com";
    const rows = await sql`
      select a.title, a.slug, a.dek, a.category,
             to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'Dy, DD Mon YYYY HH24:MI:SS') || ' GMT' as pub
      from articles a
      where a.status = 'approved'
      order by coalesce(a.published_at, a.created_at) desc
      limit 50
    `;
    const items = rows
      .map((r: any) => {
        const link = `${base}/story/${r.slug}`;
        return `<item>
  <title><![CDATA[${String(r.title)}]]></title>
  <link>${link}</link>
  <guid isPermaLink="true">${link}</guid>
  <description><![CDATA[${String(r.dek || "")}]]></description>
  <category><![CDATA[${String(r.category || "")}]]></category>
  <pubDate>${r.pub}</pubDate>
</item>`;
      })
      .join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title><![CDATA[${site}]]></title>
  <link>${base}</link>
  <description><![CDATA[${tagline || site + " news feed"}]]></description>
  <language>en</language>
  ${items}
</channel>
</rss>`;
    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=600",
      },
    });
  },

    },
  },
});
