/**
 * Community earnings gate and admin settings.
 * Every author credit on a community update passes through gateCommunityCredit. It fails closed: if the check cannot
 * be completed, the credit is held, not paid. Blocked credits are recorded so they can be released or forfeited later.
 */
import { getSql } from "@/lib/db";
import { logModerationEvent } from "./community-log.server";
import {
  communityEarningDecision, standingReasons, withdrawalMessage, kindAllowed, validateConfig,
  DEFAULT_EARNINGS_CONFIG, type AuthorStanding, type EarningsConfig, type HeldPolicy, type UpdateState,
} from "./community-earnings-rules";

const text = (v: unknown) => (v == null ? "" : String(v));
const STAFF_ADMIN = new Set(["admin", "super_admin"]);

export async function roleOf(userId: string): Promise<string> {
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [userId]);
  return text((r[0] as any)?.role).toLowerCase();
}

export async function getEarningsConfig(): Promise<EarningsConfig> {
  try {
    const sql = await getSql();
    const rows = await sql.query(`select * from community_earnings_settings where id = 1 limit 1`);
    const r: any = rows[0];
    if (!r) return DEFAULT_EARNINGS_CONFIG;
    return {
      strikeLimit: Number(r.strike_limit) || DEFAULT_EARNINGS_CONFIG.strikeLimit,
      strikeWindowDays: Number(r.strike_window_days) || DEFAULT_EARNINGS_CONFIG.strikeWindowDays,
      heldPolicy: text(r.held_policy) as HeldPolicy,
      switches: {
        views: r.earn_views !== false,
        likes: r.earn_likes !== false,
        comments: r.earn_comments !== false,
        shares: r.earn_shares !== false,
        readership: r.earn_readership !== false,
      },
    };
  } catch {
    return DEFAULT_EARNINGS_CONFIG;
  }
}

export async function saveEarningsConfig(actorId: string, input: Partial<EarningsConfig>) {
  if (!STAFF_ADMIN.has(await roleOf(actorId))) throw new Error("Only an administrator can change earnings rules.");
  const merged: EarningsConfig = {
    strikeLimit: Number(input.strikeLimit),
    strikeWindowDays: Number(input.strikeWindowDays),
    heldPolicy: input.heldPolicy as HeldPolicy,
    switches: { ...DEFAULT_EARNINGS_CONFIG.switches, ...(input.switches || {}) } as EarningsConfig["switches"],
  };
  const errs = validateConfig(merged);
  if (errs.length) throw new Error(errs[0]);
  const sw = merged.switches;
  const sql = await getSql();
  await sql.query(
    `insert into community_earnings_settings (id, strike_limit, strike_window_days, held_policy, earn_views, earn_likes,
        earn_comments, earn_shares, earn_readership, updated_by, updated_at)
     values (1,$1,$2,$3,$4,$5,$6,$7,$8,$9,now())
     on conflict (id) do update set strike_limit=$1, strike_window_days=$2, held_policy=$3, earn_views=$4, earn_likes=$5,
        earn_comments=$6, earn_shares=$7, earn_readership=$8, updated_by=$9, updated_at=now()`,
    [merged.strikeLimit, merged.strikeWindowDays, merged.heldPolicy, sw.views, sw.likes, sw.comments, sw.shares, sw.readership, actorId],
  );
  await logModerationEvent("earnings-settings", actorId, "settings_changed", JSON.stringify(merged).slice(0, 400));
  return { ok: true, config: merged };
}

export async function loadAuthorStanding(userId: string, windowDays: number): Promise<AuthorStanding> {
  const sql = await getSql();
  const p = await sql.query(`select status, social_banned from profiles where user_id = $1 limit 1`, [userId]);
  const profile: any = p[0] || {};
  // Rejections still standing: not overturned on appeal, reviewed within the window.
  const s = await sql.query(
    `select count(*)::int as n from social_posts sp
     where sp.user_id = $1 and sp.is_community_update = true and sp.status = 'rejected'
       and sp.reviewed_at > now() - make_interval(days => $2::int)
       and not exists (select 1 from community_appeals a where a.post_id = sp.id and a.status = 'overturned')`,
    [userId, windowDays],
  );
  return {
    active: (text(profile.status) || "active") === "active",
    banned: profile.social_banned === true,
    strikes: Number((s[0] as any)?.n) || 0,
  };
}

/** The state of an update, as far as earnings care. Null when it does not exist. */
export async function loadUpdateState(postId: string): Promise<(UpdateState & { authorId: string }) | null> {
  const sql = await getSql();
  const rows = await sql.query(
    `select sp.user_id, sp.is_community_update, sp.status, sp.possible_duplicate_of,
            (select count(*)::int from community_appeals a where a.post_id = sp.id and a.status = 'open') as open_appeals
     from social_posts sp where sp.id = $1 limit 1`,
    [postId],
  );
  const r: any = rows[0];
  if (!r) return null;
  return {
    authorId: text(r.user_id),
    isCommunityUpdate: r.is_community_update === true,
    status: text(r.status),
    duplicateOf: text(r.possible_duplicate_of) || null,
    openAppeals: Number(r.open_appeals) || 0,
  };
}

export type CreditRequest = {
  path: "open_feed" | "social";
  postId: string;
  authorId: string;
  kind: string;
  amount: number;
  refKey: string;
  note: string;
};

async function recordHold(r: CreditRequest, status: "held" | "forfeited", reason: string) {
  const sql = await getSql();
  await sql.query(
    `insert into community_reward_holds (id, post_id, user_id, path, kind, amount_cents, ref_key, note, reason, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`,
      r.postId, r.authorId, r.path, r.kind, Math.round(r.amount), r.refKey, r.note.slice(0, 200), reason.slice(0, 400), status,
    ],
  );
}

/** "allow" when the credit may be paid now. "blocked" when it must not be paid (it is held or forfeited per policy). */
export async function gateCommunityCredit(r: CreditRequest): Promise<"allow" | "blocked"> {
  try {
    if (!r.postId || !r.authorId || r.amount <= 0) return "allow";
    const update = await loadUpdateState(r.postId);
    if (!update || !update.isCommunityUpdate) return "allow";
    const cfg = await getEarningsConfig();
    if (!kindAllowed(cfg, r.kind)) {
      await logModerationEvent(r.postId, null, "reward_disabled", r.kind);
      return "blocked";
    }
    const standing = await loadAuthorStanding(r.authorId, cfg.strikeWindowDays);
    const decision = communityEarningDecision(update, standing, cfg);
    if (decision.eligible) return "allow";
    const reason = decision.reasons.join(" ").slice(0, 400);
    if (cfg.heldPolicy === "forfeit") {
      await recordHold(r, "forfeited", reason);
      await logModerationEvent(r.postId, null, "reward_forfeited", reason);
    } else {
      await recordHold(r, "held", reason);
      await logModerationEvent(r.postId, null, "reward_held", reason);
    }
    return "blocked";
  } catch (e) {
    console.error("[community-earnings] gate failed, credit held", e);
    return "blocked";
  }
}

/** What a contributor sees about their own earnings standing. */
export async function contributorEarningsStatus(userId: string) {
  if (!userId) throw new Error("Sign in to see your earnings standing.");
  const cfg = await getEarningsConfig();
  const sql = await getSql();
  const pm = await sql.query(`select payment_method from profiles where user_id = $1 limit 1`, [userId]);
  const standing = await loadAuthorStanding(userId, cfg.strikeWindowDays);
  const reasons = standingReasons(standing, cfg);
  const hasPaymentMethod = text((pm[0] as any)?.payment_method) !== "";
  const policyText: Record<HeldPolicy, string> = {
    forfeit: "Rewards held while an update is under review are not paid later.",
    release_on_overturn: "Rewards held while an update is under review are paid if an appeal is overturned.",
    release_when_cleared: "Rewards held while an update is under review are paid once the update is approved and your standing is good.",
  };
  const on = Object.entries(cfg.switches).filter(([, v]) => v).map(([k]) => k);
  return {
    eligible: reasons.length === 0,
    reasons,
    strikes: standing.strikes,
    strikeLimit: cfg.strikeLimit,
    strikeWindowDays: cfg.strikeWindowDays,
    withdrawalNote: withdrawalMessage(hasPaymentMethod),
    rules: [
      "Updates must be live and original to earn. Views alone never earn.",
      "Interactions on an update under appeal or being checked for repeats are held.",
      `Earnings pause while ${cfg.strikeLimit} or more of your updates are not approved in the last ${cfg.strikeWindowDays} days.`,
      policyText[cfg.heldPolicy],
      `Earning types switched on: ${on.length ? on.join(", ") : "none"}.`,
    ],
  };
}

/** Admin settings for the Earnings tab. Staff can read; only admins can change. */
export async function earningsControls(userId: string) {
  const config = await getEarningsConfig();
  const sql = await getSql();
  const rule = await sql.query(`select amount_cents, enabled from community_reporter_reward_rules where id = 'reporter-approved' limit 1`);
  const holds = await sql.query(
    `select count(*)::int as n, coalesce(sum(amount_cents),0)::int as cents from community_reward_holds where status = 'held'`,
  );
  return {
    config,
    reporterRule: { amountCents: Number((rule[0] as any)?.amount_cents) || 0, enabled: (rule[0] as any)?.enabled === true },
    holds: { count: Number((holds[0] as any)?.n) || 0, amountCents: Number((holds[0] as any)?.cents) || 0 },
    canEdit: STAFF_ADMIN.has(await roleOf(userId)),
  };
}

export async function saveReporterRule(actorId: string, input: { amountCents: number; enabled: boolean }) {
  if (!STAFF_ADMIN.has(await roleOf(actorId))) throw new Error("Only an administrator can change earnings rules.");
  const amount = Math.round(Number(input.amountCents));
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000) throw new Error("The reward must be between 0 and 1,000,000 minor units.");
  const sql = await getSql();
  await sql.query(
    `update community_reporter_reward_rules set amount_cents = $1, enabled = $2 where id = 'reporter-approved'`,
    [amount, !!input.enabled],
  );
  await logModerationEvent("earnings-settings", actorId, "reporter_rule_changed", `${amount} ${!!input.enabled}`);
  return { ok: true };
}
