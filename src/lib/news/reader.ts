/** Reader personalization: bookmarks, follows, reading history */
import { getSql } from "@/lib/db";

function text(v: unknown) { return v == null ? "" : String(v); }
function num(v: unknown) { const n = typeof v === "number" ? v : Number(v); return Number.isFinite(n) ? n : 0; }

export async function toggleBookmark(userId: string, articleId: string): Promise<{ bookmarked: boolean }> {
  const sql = await getSql();
  const existing = await sql`select id from bookmarks where user_id = ${userId} and article_id = ${articleId}`;
  if (existing[0]) {
    await sql`delete from bookmarks where id = ${text(existing[0].id)}`;
    return { bookmarked: false };
  }
  await sql`
    insert into bookmarks (id, user_id, article_id) values (${crypto.randomUUID()}, ${userId}, ${articleId})
    on conflict (user_id, article_id) do nothing
  `;
  return { bookmarked: true };
}

export async function listBookmarks(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select b.id, b.created_at, a.id as article_id, a.title, a.slug, a.dek, a.category, a.views,
      p.display_name as author_name
    from bookmarks b
    join articles a on a.id = b.article_id
    join profiles p on p.user_id = a.author_id
    where b.user_id = ${userId} and a.status = 'approved'
    order by b.created_at desc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    articleId: text(r.article_id),
    title: text(r.title),
    slug: text(r.slug),
    dek: text(r.dek),
    category: text(r.category),
    views: num(r.views),
    authorName: text(r.author_name),
    createdAt: String(r.created_at),
  }));
}

export async function toggleFollow(userId: string, followType: "author" | "category", followKey: string) {
  const sql = await getSql();
  const existing = await sql`
    select id from follows where user_id = ${userId} and follow_type = ${followType} and follow_key = ${followKey}
  `;
  if (existing[0]) {
    await sql`delete from follows where id = ${text(existing[0].id)}`;
    return { following: false };
  }
  await sql`
    insert into follows (id, user_id, follow_type, follow_key)
    values (${crypto.randomUUID()}, ${userId}, ${followType}, ${followKey})
    on conflict (user_id, follow_type, follow_key) do nothing
  `;
  return { following: true };
}

export async function recordReadingProgress(userId: string, articleId: string, progressPct: number) {
  const sql = await getSql();
  const pct = Math.max(0, Math.min(100, Math.round(progressPct)));
  await sql`
    insert into reading_history (id, user_id, article_id, progress_pct, last_read_at)
    values (${crypto.randomUUID()}, ${userId}, ${articleId}, ${pct}, now())
    on conflict (user_id, article_id) do update set progress_pct = greatest(reading_history.progress_pct, ${pct}), last_read_at = now()
  `;
}

export async function createNotification(userId: string, kind: string, title: string, body: string, link = "") {
  const sql = await getSql();
  await sql`
    insert into notifications (id, user_id, kind, title, body, link)
    values (${crypto.randomUUID()}, ${userId}, ${kind.slice(0, 40)}, ${title.slice(0, 160)}, ${body.slice(0, 500)}, ${link.slice(0, 300)})
  `;
}

export async function listNotifications(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select * from notifications where user_id = ${userId} order by created_at desc limit 50
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    kind: text(r.kind),
    title: text(r.title),
    body: text(r.body),
    link: text(r.link),
    read: Boolean(r.read_at),
    createdAt: String(r.created_at),
  }));
}
