/**
 * In-app notices to an update's author when others interact with it.
 * One notice per kind per update per day: further interactions add to the count on the unread notice.
 * Members can switch these off with the "community:interactions" topic in notification preferences.
 * Never throws: a failed notice must not break the interaction that caused it.
 */
import { getSql } from "@/lib/db";
import { pushNotification } from "./notifications";

export type CommunityInteraction = "like" | "reaction" | "comment" | "share";

const KIND: Record<CommunityInteraction, string> = {
  like: "community_like",
  reaction: "community_reaction",
  comment: "community_comment",
  share: "community_share",
};

function titleFor(i: CommunityInteraction): string {
  return {
    like: "Someone liked your update",
    reaction: "Someone reacted to your update",
    comment: "New comment on your update",
    share: "Your update was shared",
  }[i];
}

function bodyFor(i: CommunityInteraction, n: number): string {
  const many = n > 1;
  if (i === "like") return many ? `${n} people liked your update.` : "Someone liked your update.";
  if (i === "reaction") return many ? `${n} people reacted to your update.` : "Someone reacted to your update.";
  if (i === "comment") return many ? `${n} new comments on your update.` : "Someone commented on your update.";
  return many ? `${n} people shared your update.` : "Someone shared your update.";
}

async function notificationsWanted(userId: string): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql.query(`select inapp_enabled, topics_json from notification_preferences where user_id = $1 limit 1`, [userId]);
  const p: any = rows[0];
  if (!p) return true;
  if (p.inapp_enabled === false) return false;
  try {
    const topics = JSON.parse(String(p.topics_json || "{}"));
    return topics["community:interactions"] !== false;
  } catch {
    return true;
  }
}

export async function notifyCommunityInteraction(postId: string, actorId: string, interaction: CommunityInteraction) {
  try {
    if (!postId || !actorId) return;
    const sql = await getSql();
    const rows = await sql.query(`select user_id, is_community_update from social_posts where id = $1 limit 1`, [postId]);
    const p: any = rows[0];
    if (!p || p.is_community_update !== true) return;
    const authorId = String(p.user_id);
    if (authorId === actorId) return;
    if (!(await notificationsWanted(authorId))) return;

    const kind = KIND[interaction];
    const href = `/community/updates/${postId}${interaction === "comment" ? "#comments" : ""}`;
    const recent = await sql.query(
      `select id, meta from notifications
       where user_id = $1 and kind = $2 and read_at is null and meta->>'postId' = $3
         and created_at > now() - interval '1 day'
       order by created_at desc limit 1`,
      [authorId, kind, postId],
    );
    const r: any = recent[0];
    if (r) {
      const count = (Number(r.meta?.count) || 1) + 1;
      await sql.query(
        `update notifications set meta = jsonb_set(meta, '{count}', to_jsonb($2::int)), body = $3, created_at = now() where id = $1`,
        [r.id, count, bodyFor(interaction, count)],
      );
      return;
    }
    await pushNotification({
      userId: authorId, kind, title: titleFor(interaction), body: bodyFor(interaction, 1), href,
      meta: { postId, count: 1 },
    });
  } catch (e) {
    console.error("[community-notify]", e);
  }
}
