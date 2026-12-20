/**
 * Cron: process saved_searches and notify users of new matching services.
 * Usage: node scripts/saved-search-alerts.mjs
 * Suggested cron: 0 * * * * cd /app && node scripts/saved-search-alerts.mjs
 */
import { getSql } from "../src/lib/db.ts";

// Plain SQL via migrate's env — use dynamic import of built path when available
async function main() {
  const { default: postgres } = await import("postgres").catch(() => ({ default: null }));
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("[saved-search-alerts] DATABASE_URL not set — skip");
    process.exit(0);
  }
  const sql = postgres(url, { max: 2 });
  try {
    const searches = await sql`
      select id, user_id, query, category_slug, location, alert_frequency, last_alerted_at
      from saved_searches
      where alert_enabled = true
      order by last_alerted_at nulls first
      limit 200
    `;
    let sent = 0;
    for (const s of searches) {
      const freq = String(s.alert_frequency || "daily");
      if (s.last_alerted_at) {
        const hours = (Date.now() - new Date(s.last_alerted_at).getTime()) / 3600000;
        if (freq === "daily" && hours < 20) continue;
        if (freq === "weekly" && hours < 150) continue;
        if (freq === "instant" && hours < 0.5) continue;
      }
      const q = `%${String(s.query || "").slice(0, 80)}%`;
      const cat = String(s.category_slug || "");
      const loc = `%${String(s.location || "").slice(0, 80)}%`;
      const matches = await sql`
        select id, title from provider_services
        where status = 'live'
          and ($1 = '' or title ilike $1 or summary ilike $1)
          and ($2 = '' or category_id = $2 or category_id in (select id from space_categories where slug = $2))
          and ($3 = '%%' or location ilike $3)
          and published_at > coalesce(${s.last_alerted_at}, now() - interval '7 days')
        order by published_at desc
        limit 5
      `;
      if (!matches.length) {
        await sql`update saved_searches set last_alerted_at = now() where id = ${s.id}`;
        continue;
      }
      const body = matches.map((m) => m.title).join(", ");
      try {
        await sql`
          insert into notifications (id, user_id, kind, title, body, link, created_at)
          values (
            ${crypto.randomUUID()},
            ${s.user_id},
            'saved_search',
            ${"New services match your search"},
            ${body.slice(0, 300)},
            ${"/spaces/search"},
            now()
          )
        `;
      } catch {
        /* notifications schema may differ */
      }
      for (const m of matches) {
        try {
          await sql`
            insert into saved_search_alerts_sent (search_id, user_id, service_id)
            values (${s.id}, ${s.user_id}, ${m.id})
          `;
        } catch { /* */ }
      }
      await sql`update saved_searches set last_alerted_at = now() where id = ${s.id}`;
      sent += 1;
    }
    console.log(`[saved-search-alerts] processed ${searches.length} searches, alerts ${sent}`);
  } finally {
    await sql.end({ timeout: 2 });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
