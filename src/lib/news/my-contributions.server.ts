/**
 * Owner-only contribution summary (strategy sections 7 and 14). Every query is
 * scoped to the caller's own user id. Nothing here is public, cached or shared.
 */
import { getSql } from "@/lib/db";
import { EMPTY_CONTRIBUTIONS, type MyContributions } from "./my-contributions.ts";

export { hasContributions } from "./my-contributions.ts";

export async function loadMyContributions(userId: string): Promise<MyContributions> {
  if (!userId) return { ...EMPTY_CONTRIBUTIONS, recent: [] };
  const sql = await getSql();
  const counts = await sql`
    select status, count(*)::int as n from articles where author_id = ${userId} group by status
  `;
  const totals = await sql`
    select coalesce(sum(amount_cents), 0)::bigint as total,
           coalesce(sum(case when created_at > now() - interval '30 days' then amount_cents else 0 end), 0)::bigint as last30
    from earnings where user_id = ${userId}
  `;
  const recent = await sql`
    select title, slug, status from articles where author_id = ${userId} order by created_at desc limit 3
  `;
  const byStatus: Record<string, number> = {};
  for (const r of counts) byStatus[String(r.status)] = Number(r.n) || 0;
  const t = totals[0] || {};
  return {
    published: byStatus.approved || 0,
    pending: byStatus.pending || 0,
    drafts: byStatus.draft || 0,
    revision: byStatus.revision || 0,
    rejected: byStatus.rejected || 0,
    earningsCents: Number(t.total) || 0,
    last30Cents: Number(t.last30) || 0,
    recent: recent.map((r: Record<string, unknown>) => ({ title: String(r.title || ""), slug: String(r.slug || ""), status: String(r.status || "") })),
  };
}

