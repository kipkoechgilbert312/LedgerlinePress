/**
 * Reporter reward for an approved reporter update. Uses the reporter reward rule (reporter-approved) and the
 * same community earnings gate as every other credit. Paid once per update.
 */
import { getSql } from "@/lib/db";
import { creditAuthor } from "./open-feed-creator.server";

const text = (v: unknown) => (v == null ? "" : String(v));

export async function awardReporterApproval(postId: string): Promise<{ awarded: boolean; reason: string }> {
  const sql = await getSql();
  const p = await sql.query(`select user_id, community_kind from social_posts where id = $1 limit 1`, [postId]);
  const post: any = p[0];
  if (!post || text(post.community_kind) !== "reporter") return { awarded: false, reason: "not a reporter update" };
  const rule = await sql.query(
    `select amount_cents, enabled, reward_type from community_reporter_reward_rules where id = 'reporter-approved' limit 1`,
  );
  const r: any = rule[0];
  if (!r || r.enabled !== true || Number(r.amount_cents) <= 0 || text(r.reward_type) !== "earn_cents") {
    return { awarded: false, reason: "reward is off" };
  }
  // Once per update: already paid, or already held and not forfeited.
  const done = await sql.query(
    `select 1 from open_feed_earn_ledger where post_id = $1 and kind = 'reporter_approved'
     union all
     select 1 from community_reward_holds where post_id = $1 and kind = 'reporter_approved' and status <> 'forfeited'
     limit 1`,
    [postId],
  );
  if ((done as any[]).length) return { awarded: false, reason: "already rewarded" };
  await creditAuthor(text(post.user_id), "reporter_approved", Number(r.amount_cents), postId);
  return { awarded: true, reason: "" };
}
