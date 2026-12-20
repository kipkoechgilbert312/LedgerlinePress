/** Moderation and earnings audit log. Kept in its own module so every community module can use it without import cycles. */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

const hex = () => randomBytes(10).toString("hex");

/** Writes one row to the moderation log. Never throws. */
export async function logModerationEvent(postId: string, actorId: string | null, action: string, detail = "") {
  try {
    const sql = await getSql();
    await sql.query(
      `insert into community_moderation_log (id, post_id, actor_id, action, detail) values ($1,$2,$3,$4,$5)`,
      [hex(), postId, actorId, action, detail.slice(0, 400)],
    );
  } catch (e) {
    console.error("[community-log]", e);
  }
}
