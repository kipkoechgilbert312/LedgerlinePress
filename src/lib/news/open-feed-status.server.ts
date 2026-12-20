/**
 * Open Feed status stories — Facebook-like: post status, react, comment.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}

export const listOpenFeedStatusesFn = createServerFn({ method: "GET" })
  .validator((d?: { limit?: number; userId?: string }) => d || {})
  .handler(async ({ data }) => {
    try {
      const limit = Math.min(50, data.limit || 30);
      const rows = await q(
        `select * from open_feed_statuses where status = 'visible' and deleted_at is null
         order by created_at desc limit $1`,
        [limit],
      );
      const ids = (rows as any[]).map((r) => r.id);
      let myReactions: any[] = [];
      if (data.userId && ids.length) {
        myReactions = await q(
          `select status_id, reaction from open_feed_status_reactions
           where user_id = $1 and status_id = any($2::text[])`,
          [data.userId, ids],
        );
      }
      const map = Object.fromEntries(myReactions.map((r) => [r.status_id, r.reaction]));
      return {
        statuses: (rows as any[]).map((r) => ({
          id: r.id,
          userId: r.user_id,
          authorName: r.author_name,
          authorHandle: r.author_handle,
          body: r.body,
          mediaUrl: r.media_url,
          mediaType: r.media_type,
          reactionCount: r.reaction_count,
          commentCount: r.comment_count,
          createdAt: r.created_at,
          myReaction: map[r.id] || null,
        })),
      };
    } catch {
      return { statuses: [] };
    }
  });

export const createOpenFeedStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { body: string; mediaUrl?: string; mediaType?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in to post a status.");
    const body = String(data.body || "").trim().slice(0, 5000);
    if (!body && !data.mediaUrl) throw new Error("Write something or add media.");
    const u = (context as any)?.user || {};
    const id = crypto.randomUUID();
    await q(
      `insert into open_feed_statuses
       (id, user_id, author_name, author_handle, body, media_url, media_type)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        id,
        userId,
        u.name || u.displayName || u.email?.split?.("@")?.[0] || "Member",
        u.handle || u.username || "",
        body,
        data.mediaUrl || "",
        data.mediaUrl ? data.mediaType || "image" : "none",
      ],
    );
    return { ok: true, id };
  });

export const reactOpenFeedStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { statusId: string; reaction: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const reaction = ["like", "love", "haha", "wow", "sad", "angry"].includes(data.reaction)
      ? data.reaction
      : "like";
    const existing = await q1(
      `select id, reaction from open_feed_status_reactions where status_id=$1 and user_id=$2`,
      [data.statusId, userId],
    );
    if (existing && (existing as any).reaction === reaction) {
      await q(`delete from open_feed_status_reactions where id=$1`, [(existing as any).id]);
      await q(
        `update open_feed_statuses set reaction_count = greatest(0, reaction_count-1) where id=$1`,
        [data.statusId],
      );
      return { ok: true, reaction: null };
    }
    if (existing) {
      await q(`update open_feed_status_reactions set reaction=$2 where id=$1`, [
        (existing as any).id,
        reaction,
      ]);
      return { ok: true, reaction };
    }
    await q(
      `insert into open_feed_status_reactions (id, status_id, user_id, reaction)
       values ($1,$2,$3,$4)`,
      [crypto.randomUUID(), data.statusId, userId, reaction],
    );
    await q(`update open_feed_statuses set reaction_count = reaction_count+1 where id=$1`, [
      data.statusId,
    ]);
    return { ok: true, reaction };
  });

export const commentOpenFeedStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { statusId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const body = String(data.body || "").trim().slice(0, 2000);
    if (body.length < 1) throw new Error("Empty comment");
    const u = (context as any)?.user || {};
    const id = crypto.randomUUID();
    await q(
      `insert into open_feed_status_comments (id, status_id, user_id, author_name, body, parent_id)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        data.statusId,
        userId,
        u.name || u.displayName || "Member",
        body,
        data.parentId || "",
      ],
    );
    await q(`update open_feed_statuses set comment_count = comment_count+1 where id=$1`, [
      data.statusId,
    ]);
    return { ok: true, id };
  });

export const listOpenFeedStatusCommentsFn = createServerFn({ method: "GET" })
  .validator((d: { statusId: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select * from open_feed_status_comments
       where status_id=$1 and status='visible' order by created_at asc limit 100`,
      [data.statusId],
    );
    return {
      comments: (rows as any[]).map((r) => ({
        id: r.id,
        body: r.body,
        authorName: r.author_name,
        userId: r.user_id,
        parentId: r.parent_id,
        createdAt: r.created_at,
      })),
    };
  });

/** @mention helper — search users by handle/name for composer autocomplete */
export const searchMentionUsersFn = createServerFn({ method: "GET" })
  .validator((d: { q: string }) => d)
  .handler(async ({ data }) => {
    const qstr = String(data.q || "").replace(/^@/, "").trim().slice(0, 40);
    if (qstr.length < 1) return { users: [] };
    try {
      const rows = await q(
        `select id, handle, name, display_name from profiles
         where handle ilike $1 or name ilike $1 or display_name ilike $1
         limit 8`,
        ["%" + qstr + "%"],
      );
      return {
        users: (rows as any[]).map((r) => ({
          id: r.id,
          handle: r.handle || "",
          name: r.display_name || r.name || r.handle || "User",
        })),
      };
    } catch {
      return { users: [] };
    }
  });
