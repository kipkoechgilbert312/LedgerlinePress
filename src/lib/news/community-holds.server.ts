/**
 * Releases or forfeits held community rewards according to the admin's policy.
 * Release uses the existing credit writers with bypass, so the gate is not applied twice.
 */
import { getSql } from "@/lib/db";
import { creditAuthor } from "./open-feed-creator.server";
import { awardSocial } from "./social-feed-rewards.server";
import { logModerationEvent } from "./community-log.server";
import { communityEarningDecision, holdAction, type HoldEvent } from "./community-earnings-rules";
import { getEarningsConfig, loadAuthorStanding, loadUpdateState } from "./community-earnings.server";

const text = (v: unknown) => (v == null ? "" : String(v));

async function resolveHold(h: any, status: "released" | "forfeited", actorId: string | null) {
  const sql = await getSql();
  await sql.query(
    `update community_reward_holds set status = $2, resolved_at = now(), resolved_by = $3 where id = $1 and status = 'held'`,
    [text(h.id), status, actorId],
  );
}

async function payHold(h: any) {
  if (text(h.path) === "open_feed") {
    await creditAuthor(text(h.user_id), text(h.kind), Number(h.amount_cents), text(h.post_id), true);
  } else {
    const sql = await getSql();
    await awardSocial(sql, text(h.user_id), text(h.post_id), text(h.kind), Number(h.amount_cents), text(h.ref_key), text(h.note), true);
  }
}

/** Applies one event to every held reward on an update. Called when an appeal is overturned. */
export async function applyHoldEvent(postId: string, event: HoldEvent, actorId: string | null = null) {
  const cfg = await getEarningsConfig();
  const sql = await getSql();
  const rows = await sql.query(`select * from community_reward_holds where post_id = $1 and status = 'held'`, [postId]);
  let released = 0;
  let forfeited = 0;
  for (const h of rows as any[]) {
    const action = holdAction(cfg.heldPolicy, event);
    if (action === "release") {
      await payHold(h);
      await resolveHold(h, "released", actorId);
      released++;
    } else if (action === "forfeit") {
      await resolveHold(h, "forfeited", actorId);
      forfeited++;
    }
  }
  if (released || forfeited) await logModerationEvent(postId, actorId, "holds_" + event, `released ${released}, forfeited ${forfeited}`);
  return { released, forfeited };
}

/** Re-checks held rewards against the current state of each update. Run from the scheduled cron route. */
export async function sweepCommunityHolds(limit = 200) {
  const cfg = await getEarningsConfig();
  const sql = await getSql();
  const rows = await sql.query(
    `select * from community_reward_holds where status = 'held' order by created_at asc limit $1`,
    [Math.min(Math.max(Math.floor(limit), 1), 1000)],
  );
  let released = 0;
  let forfeited = 0;
  let kept = 0;
  for (const h of rows as any[]) {
    const update = await loadUpdateState(text(h.post_id));
    if (!update) { await resolveHold(h, "forfeited", null); forfeited++; continue; }
    if (update.status === "deleted") {
      await resolveHold(h, "forfeited", null);
      forfeited++;
      continue;
    }
    const standing = await loadAuthorStanding(text(h.user_id), cfg.strikeWindowDays);
    const cleared = communityEarningDecision(update, standing, cfg).eligible;
    if (!cleared) { kept++; continue; }
    const action = holdAction(cfg.heldPolicy, "cleared");
    if (action === "release") {
      await payHold(h);
      await resolveHold(h, "released", null);
      released++;
    } else {
      kept++;
    }
  }
  return { checked: rows.length, released, forfeited, kept };
}
