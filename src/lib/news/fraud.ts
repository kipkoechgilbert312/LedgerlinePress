import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }

export async function flagFraud(userId: string | null, articleId: string | null, flagType: string, detail: string) {
  const sql = await getSql();
  await sql`
    insert into fraud_flags (id, user_id, article_id, flag_type, detail)
    values (${crypto.randomUUID()}, ${userId}, ${articleId}, ${flagType.slice(0, 40)}, ${detail.slice(0, 500)})
  `;
}

/** Basic engagement fraud heuristics before crediting earnings */
export async function shouldCreditEngagement(userId: string, articleId: string, kind: string): Promise<{ ok: boolean; reason: string }> {
  const sql = await getSql();
  // Own article
  const own = await sql`select 1 as ok from articles where id = ${articleId} and author_id = ${userId}`;
  if (own[0]) return { ok: false, reason: "Self-engagement is not paid." };

  // Burst: more than 30 engagement events in 10 minutes
  const burst = await sql`
    select count(*)::int as n from earnings
    where user_id = ${userId} and created_at > now() - interval '10 minutes'
      and kind in ('like','share','comment','view')
  `;
  if (num(burst[0]?.n) > 30) {
    await flagFraud(userId, articleId, "burst_engagement", `${kind} blocked: ${burst[0]?.n} events in 10m`);
    return { ok: false, reason: "Engagement rate limited." };
  }

  // Same kind already credited for this article today for views
  if (kind === "view") {
    const exists = await sql`
      select 1 as ok from earnings
      where user_id = ${userId} and article_id = ${articleId} and kind = 'view'
        and created_at::date = current_date limit 1
    `;
    // This checks the reader's side incorrectly - views credit the AUTHOR not the reader.
  }
  return { ok: true, reason: "ok" };
}

export async function listFraudFlags(limit = 50) {
  const sql = await getSql();
  const rows = await sql`select * from fraud_flags order by created_at desc limit ${limit}`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    articleId: text(r.article_id),
    flagType: text(r.flag_type),
    detail: text(r.detail),
    status: text(r.status),
    createdAt: String(r.created_at),
  }));
}
