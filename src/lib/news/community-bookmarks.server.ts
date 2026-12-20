/** Bookmarks for community updates. Kept apart from article bookmarks. Only published updates can be saved. */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}

async function requirePublished(postId: string) {
  const sql = await getSql();
  const found = await sql.query(
    `select id from social_posts where id = $1 and is_community_update = true and status = 'published' limit 1`,
    [postId],
  );
  if (!(found as any[])[0]) throw new Error("Update not found");
}

export async function isCommunityBookmarked(userId: string, postId: string) {
  const sql = await getSql();
  const rows = await sql.query(`select 1 from community_bookmarks where user_id = $1 and post_id = $2 limit 1`, [userId, postId]);
  return (rows as any[]).length > 0;
}

export async function toggleCommunityBookmark(userId: string, postId: string) {
  await requirePublished(postId);
  const sql = await getSql();
  if (await isCommunityBookmarked(userId, postId)) {
    await sql.query(`delete from community_bookmarks where user_id = $1 and post_id = $2`, [userId, postId]);
    return { bookmarked: false };
  }
  await sql.query(`insert into community_bookmarks (user_id, post_id) values ($1, $2) on conflict do nothing`, [userId, postId]);
  return { bookmarked: true };
}

export async function listCommunityBookmarks(userId: string) {
  const sql = await getSql();
  const rows = await sql.query(
    `select sp.id, sp.body, sp.created_at, cc.name as category_name
     from community_bookmarks b
     join social_posts sp on sp.id = b.post_id
     join community_categories cc on cc.id = sp.community_category_id
     where b.user_id = $1 and sp.status = 'published'
     order by b.created_at desc
     limit 100`,
    [userId],
  );
  return (rows as any[]).map((r) => {
    const body = text(r.body).trim();
    return {
      id: text(r.id),
      excerpt: body.length > 160 ? `${body.slice(0, 160).trimEnd()}…` : body,
      categoryName: text(r.category_name),
      createdAt: text(r.created_at),
    };
  });
}
