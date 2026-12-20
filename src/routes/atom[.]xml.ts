import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

/** Atom syndication feed (multi-channel distribution companion to RSS). */
export const Route = createFileRoute("/atom.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const sql = await getSql();
        const settings = await sql`select site_name, tagline from site_settings where id = 1`;
        const site = String(settings[0]?.site_name || "Ledgerline");
        const tagline = String(settings[0]?.tagline || "");
        const rows = await sql`
          select a.title, a.slug, a.dek,
                 coalesce(a.published_at, a.created_at) as published_at,
                 coalesce(p.display_name, p.handle, 'Staff') as author
          from articles a
          left join profiles p on p.user_id = a.author_id
          where a.status = 'approved'
          order by coalesce(a.published_at, a.created_at) desc
          limit 50
        `;
        const updated = rows[0]?.published_at
          ? new Date(String(rows[0].published_at)).toISOString()
          : new Date().toISOString();
        const entries = rows
          .map((r: Record<string, any>) => {
            const link = `${origin}/story/${r.slug}`;
            const pub = new Date(String(r.published_at)).toISOString();
            const title = escape(String(r.title || ""));
            const summary = escape(String(r.dek || ""));
            return `  <entry>
    <title>${title}</title>
    <link href="${link}" rel="alternate"/>
    <id>${link}</id>
    <updated>${pub}</updated>
    <author><name>${escape(String(r.author || "Staff"))}</name></author>
    <summary>${summary}</summary>
  </entry>`;
          })
          .join("\n");
        const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escape(site)}</title>
  <subtitle>${escape(tagline)}</subtitle>
  <link href="${origin}/atom.xml" rel="self"/>
  <link href="${origin}/"/>
  <id>${origin}/</id>
  <updated>${updated}</updated>
${entries}
</feed>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/atom+xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600",
          },
        });
      },
    },
  },
});

function escape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
