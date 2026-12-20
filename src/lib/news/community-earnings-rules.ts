/**
 * Community contributor earnings rules. Pure: no database, no framework.
 *
 * Admins set these values (see community_earnings_settings). The defaults here are used until an admin changes them.
 * Earnings for a community update use the existing author credit paths. These rules sit on top of the existing ones.
 * An interaction earns only when the update is live and original, has no open appeal, and its author is in good standing.
 * Nothing reads views, followers or reactions to decide eligibility, and nothing promises a payment.
 */

export type EarnSwitch = "views" | "likes" | "comments" | "shares" | "readership";
export type HeldPolicy = "forfeit" | "release_on_overturn" | "release_when_cleared";

export type EarningsConfig = {
  strikeLimit: number;
  strikeWindowDays: number;
  heldPolicy: HeldPolicy;
  switches: Record<EarnSwitch, boolean>;
};

export const DEFAULT_EARNINGS_CONFIG: EarningsConfig = {
  strikeLimit: 1,
  strikeWindowDays: 30,
  heldPolicy: "release_when_cleared",
  switches: { views: true, likes: true, comments: true, shares: true, readership: true },
};

/** Kept for existing imports. The live values come from the admin settings. */
export const EARNINGS_RULES = {
  strikeLimit: DEFAULT_EARNINGS_CONFIG.strikeLimit,
  strikeWindowDays: DEFAULT_EARNINGS_CONFIG.strikeWindowDays,
} as const;

export type AuthorStanding = { active: boolean; banned: boolean; strikes: number };
export type UpdateState = { isCommunityUpdate: boolean; status: string; duplicateOf: string | null; openAppeals: number };

/** Which admin switch controls a credit kind. Unrecognised kinds (such as reporter rewards) are governed by their own rule. */
export function switchForKind(kind: string): EarnSwitch | null {
  const k = String(kind || "").toLowerCase();
  if (k.includes("engagement_unit") || k.includes("reader")) return "readership";
  if (k.includes("view")) return "views";
  if (k.includes("like")) return "likes";
  if (k.includes("comment")) return "comments";
  if (k.includes("share")) return "shares";
  return null;
}

export function kindAllowed(cfg: EarningsConfig, kind: string): boolean {
  const sw = switchForKind(kind);
  return sw === null || cfg.switches[sw] === true;
}

export function standingReasons(s: AuthorStanding, cfg: EarningsConfig = DEFAULT_EARNINGS_CONFIG): string[] {
  const reasons: string[] = [];
  if (!s.active) reasons.push("Your account is not active.");
  if (s.banned) reasons.push("Your account is restricted from earning.");
  if (s.strikes >= cfg.strikeLimit) {
    reasons.push(
      `Earnings are paused while ${s.strikes} of your updates are not approved in the last ${cfg.strikeWindowDays} days.`,
    );
  }
  return reasons;
}

/** Whether one interaction with an update may earn for its author. Non-community updates are not decided here. */
export function communityEarningDecision(
  u: UpdateState,
  s: AuthorStanding,
  cfg: EarningsConfig = DEFAULT_EARNINGS_CONFIG,
): { eligible: boolean; reasons: string[] } {
  if (!u.isCommunityUpdate) return { eligible: true, reasons: [] };
  const reasons = standingReasons(s, cfg);
  if (u.status !== "published") reasons.push("This update is not live.");
  if (u.duplicateOf) reasons.push("This update is being checked for repeats.");
  if (u.openAppeals > 0) reasons.push("This update has an open appeal.");
  return { eligible: reasons.length === 0, reasons };
}

export type HoldEvent = "cleared" | "overturned" | "deleted";
export type HoldAction = "release" | "keep" | "forfeit";

/**
 * What happens to a held reward, given the admin's policy and what just happened to the update.
 *  forfeit               -> never paid
 *  release_on_overturn   -> paid when an appeal is overturned
 *  release_when_cleared  -> paid once the update is live and the author is in good standing
 * A deleted update always forfeits, whatever the policy.
 */
export function holdAction(policy: HeldPolicy, event: HoldEvent): HoldAction {
  if (event === "deleted") return "forfeit";
  if (policy === "forfeit") return "forfeit";
  if (policy === "release_on_overturn") return event === "overturned" ? "release" : "keep";
  return event === "cleared" ? "release" : "keep";
}

/** Withdrawing needs a payment method. Earning does not. */
export function withdrawalMessage(hasPaymentMethod: boolean): string {
  return hasPaymentMethod
    ? "You have a payment method on file, so earned amounts can be withdrawn once the usual payout rules are met."
    : "Add a payment method on your creator dashboard before you can withdraw earnings. Earning does not need one.";
}

export function validateConfig(c: Partial<EarningsConfig>): string[] {
  const errs: string[] = [];
  if (!Number.isInteger(c.strikeLimit) || (c.strikeLimit as number) < 1 || (c.strikeLimit as number) > 10) {
    errs.push("Strike limit must be a whole number from 1 to 10.");
  }
  if (!Number.isInteger(c.strikeWindowDays) || (c.strikeWindowDays as number) < 1 || (c.strikeWindowDays as number) > 365) {
    errs.push("Strike window must be a whole number of days from 1 to 365.");
  }
  if (!["forfeit", "release_on_overturn", "release_when_cleared"].includes(String(c.heldPolicy))) {
    errs.push("Choose what happens to held rewards.");
  }
  return errs;
}
