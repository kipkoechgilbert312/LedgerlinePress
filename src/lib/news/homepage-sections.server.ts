/** Server: trending topics for the homepage. A topic trends by how many published stories use it in the last 48 hours. */
import { getSql } from "@/lib/db";

export async function listTrendingTopics(limit = 10) {
  try {
    const sql = await getSql();
    const n = Math.min(20, Math.max(1, Math.trunc(limit) || 10));
    const rows = await sql.query(
      `select t.slug, t.name, count(distinct a.id)::int as stories
       from article_tags at
       join tags t on t.id = at.tag_id
       join articles a on a.id = at.article_id
       where a.status in ('approved','published','live')
         and coalesce(a.published_at, a.created_at) >= now() - interval '48 hours'
       group by t.slug, t.name
       order by stories desc, t.name asc
       limit $1`,
      [n],
    );
    return (rows as any[]).map((r) => ({ slug: String(r.slug), name: String(r.name), stories: Number(r.stories) || 0 }));
  } catch (err) {
    console.error("[homepage] trending topics failed", err);
    return [];
  }
}
