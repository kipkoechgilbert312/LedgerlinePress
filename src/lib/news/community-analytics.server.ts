/**
 * Community analytics for staff: per-category activity over a window (default 30 days).
 * Read-only. Counts come from social_posts; nothing about individual readers is returned.
 */
import { getSql } from "@/lib/db";

const STAFF = new Set(["admin", "super_admin", "editor"]);

export async function categoryAnalytics(actorId: string, days = 30) {
  if (!actorId) throw new Error("Sign in required");
  const sql = await getSql();
  const who = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  if (!STAFF.has(String((who[0] as any)?.role || "").toLowerCase())) throw new Error("Staff only");
  const windowDays = Math.min(Math.max(Math.floor(Number(days) || 30), 1), 365);
  const rows = await sql.query(
    `select cc.id, cc.name, cc.enabled,
            count(sp.id) filter (where sp.status = 'published' and sp.created_at >= now() - make_interval(days => $1::int))::int as published,
            count(sp.id) filter (where sp.status = 'pending')::int as pending,
            coalesce(sum(sp.views) filter (where sp.created_at >= now() - make_interval(days => $1::int)), 0)::int as views,
            coalesce(sum(sp.comments) filter (where sp.created_at >= now() - make_interval(days => $1::int)), 0)::int as comments,
            coalesce(sum(sp.shares) filter (where sp.created_at >= now() - make_interval(days => $1::int)), 0)::int as shares
     from community_categories cc
     left join social_posts sp on sp.community_category_id = cc.id and sp.is_community_update = true
     group by cc.id, cc.name, cc.enabled, cc.sort_order
     order by cc.sort_order, cc.name`,
    [windowDays],
  );
  return {
    days: windowDays,
    categories: (rows as any[]).map((r) => ({
      id: String(r.id),
      name: String(r.name || ""),
      enabled: r.enabled === true,
      published: Number(r.published) || 0,
      pending: Number(r.pending) || 0,
      views: Number(r.views) || 0,
      comments: Number(r.comments) || 0,
      shares: Number(r.shares) || 0,
    })),
  };
}
