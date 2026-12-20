/**
 * Tells followers when a community publishes a new update. Respects each member's choice:
 * no follow, notifications switched off for the community, or in-app notifications off in their preferences.
 * One notice per update, at most 500 followers. Never throws.
 */
import { getSql } from "@/lib/db";
import { pushNotification } from "./notifications";

const text = (v: unknown) => (v == null ? "" : String(v));
const MAX_RECIPIENTS = 500;

async function allowsInApp(userId: string): Promise<boolean> {
  const sql = await getSql();
  const rows = await sql.query(`select inapp_enabled, topics_json from notification_preferences where user_id = $1 limit 1`, [userId]);
  const p: any = rows[0];
  if (!p) return true;
  if (p.inapp_enabled === false) return false;
  try {
    return JSON.parse(String(p.topics_json || "{}"))["community:follows"] !== false;
  } catch {
    return true;
  }
}

export async function notifyFollowersOfNewUpdate(postId: string): Promise<number> {
  try {
    const sql = await getSql();
    const done = await sql.query(`select 1 from notifications where kind = 'community_new_update' and meta->>'postId' = $1 limit 1`, [postId]);
    if ((done as any[]).length) return 0;
    const rows = await sql.query(
      `select sp.user_id, sp.body, sp.community_id, sp.status, c.name as community_name
       from social_posts sp join communities c on c.id = sp.community_id
       where sp.id = $1 and sp.status = 'published' and sp.is_community_update = true limit 1`,
      [postId],
    );
    const p: any = rows[0];
    if (!p) return 0;
    const followers = await sql.query(
      `select user_id from community_follows where community_id = $1 and notify = true and user_id <> $2 limit $3`,
      [text(p.community_id), text(p.user_id), MAX_RECIPIENTS],
    );
    const body = text(p.body);
    const excerpt = body.length > 120 ? `${body.slice(0, 120).trimEnd()}…` : body;
    let sent = 0;
    for (const f of followers as any[]) {
      try {
        if (!(await allowsInApp(text(f.user_id)))) continue;
        await pushNotification({
          userId: text(f.user_id),
          kind: "community_new_update",
          title: `New in ${text(p.community_name)}`,
          body: excerpt,
          href: `/community/updates/${postId}`,
          meta: { postId, communityId: text(p.community_id) },
        });
        sent++;
      } catch (e) {
        console.error("[community-follow-notify] one recipient failed", e);
      }
    }
    return sent;
  } catch (e) {
    console.error("[community-follow-notify]", e);
    return 0;
  }
}
