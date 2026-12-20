/** Server: records a counted share for a visitor, anonymous or signed in. */
import { getSql } from "@/lib/db";
import { normaliseChannel, shouldCount } from "./share-tracking";

const LIVE = ["approved", "published", "live"];

export async function recordShareEvent(input: { slug?: string; articleId?: string; channel: unknown; visitorKey: unknown; userId?: string }) {
  const channel = normaliseChannel(input.channel);
  const visitorKey = String(input.visitorKey ?? "").trim().slice(0, 80);
  const slug = String(input.slug ?? "").trim().slice(0, 200);
  const articleId = String(input.articleId ?? "").trim().slice(0, 80);
  if (!channel || visitorKey.length < 8 || (!slug && !articleId)) return { counted: false, shares: 0, message: "" };

  const sql = await getSql();
  const art = articleId
    ? await sql.query(`select id, status, shares from articles where id = $1 limit 1`, [articleId])
    : await sql.query(`select id, status, shares from articles where slug = $1 limit 1`, [slug]);
  const a: any = art[0];
  if (!a || !LIVE.includes(String(a.status))) return { counted: false, shares: 0, message: "" };

  const today = await sql.query(
    `select count(*)::int as n from article_share_events
     where article_id = $1 and visitor_key = $2 and share_day = current_date`,
    [a.id, visitorKey],
  );
  const countedToday = Number((today[0] as any)?.n) || 0;
  if (!shouldCount(countedToday)) return { counted: false, shares: Number(a.shares) || 0, message: "" };

  const id = `${a.id}-${visitorKey.slice(0, 16)}-${channel}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const inserted = await sql.query(
    `insert into article_share_events (id, article_id, visitor_key, user_id, channel)
     values ($1, $2, $3, $4, $5)
     on conflict (article_id, visitor_key, channel, share_day) do nothing
     returning id`,
    [id, a.id, visitorKey, String(input.userId || ""), channel],
  );
  if (!inserted.length) return { counted: false, shares: Number(a.shares) || 0, message: "" };

  const updated = await sql.query(`update articles set shares = shares + 1 where id = $1 returning shares`, [a.id]);
  return { counted: true, shares: Number((updated[0] as any)?.shares) || 0, message: "" };
}
