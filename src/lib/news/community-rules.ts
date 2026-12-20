/**
 * Community update and homepage section rules. Pure: no database, no framework.
 * Implements the approved permissions: every ordinary submission is moderated; verified
 * community reporters get priority review; sensitive categories need verification.
 */

export type ModerationPolicy = "open" | "review" | "verified_only";
export type Ranking = "newest" | "featured" | "most_discussed" | "most_shared" | "rising" | "nearby" | "editorial";

/** Editor-controlled labels. Only staff assign these; automated suggestions never publish a label. */
export const EDITORIAL_LABELS = ["good_news", "untold_story", "people_making_a_difference", "community_spotlight"] as const;
export type EditorialLabel = (typeof EDITORIAL_LABELS)[number];
export type Layout = "feature" | "grid" | "list" | "spotlight";
export type Slot = "centre" | "left" | "right" | "full";
export type SectionStatus = "draft" | "published" | "scheduled" | "hidden";

export const RANKINGS: Ranking[] = ["newest", "featured", "most_discussed", "most_shared", "rising", "nearby", "editorial"];
export const LAYOUTS: Layout[] = ["feature", "grid", "list", "spotlight"];
export const SLOTS: Slot[] = ["centre", "left", "right", "full"];

export type Decision = "publish" | "priority_review" | "review" | "reject";

/** What happens to a new community update. Staff always publish; nobody skips moderation. */
export function publishDecision(input: {
  policy: ModerationPolicy;
  isStaff: boolean;
  isVerifiedReporter: boolean;
  isVerifiedUser: boolean;
}): Decision {
  if (input.isStaff) return "publish";
  if (input.policy === "verified_only" && !input.isVerifiedUser && !input.isVerifiedReporter) return "reject";
  if (input.isVerifiedReporter) return "priority_review";
  return "review";
}

export type SectionInput = {
  title: string;
  slot: Slot;
  layout: Layout;
  ranking: Ranking;
  itemCount: number;
  minItems: number;
  categoryIds: string[];
  labelKey?: string | null;
  publishAt?: string | null;
  unpublishAt?: string | null;
};

/** Returns every problem with a section definition, so an admin sees them all at once. */
export function validateSection(s: SectionInput): string[] {
  const errors: string[] = [];
  const title = String(s.title || "").trim();
  if (title.length < 3 || title.length > 80) errors.push("Give the section a title of 3 to 80 characters.");
  if (!SLOTS.includes(s.slot)) errors.push("Choose a valid slot.");
  if (!LAYOUTS.includes(s.layout)) errors.push("Choose a valid layout.");
  if (!RANKINGS.includes(s.ranking)) errors.push("Choose a valid ranking.");
  if (!Number.isInteger(s.itemCount) || s.itemCount < 1 || s.itemCount > 12) errors.push("Show between 1 and 12 updates.");
  if (!Number.isInteger(s.minItems) || s.minItems < 1 || s.minItems > 12) errors.push("Minimum items must be between 1 and 12.");
  if (Number.isInteger(s.itemCount) && Number.isInteger(s.minItems) && s.minItems > s.itemCount) {
    errors.push("The minimum cannot be higher than the number shown.");
  }
  if (s.ranking === "editorial" && !EDITORIAL_LABELS.includes(String(s.labelKey || "") as EditorialLabel)) {
    errors.push("An editorial section must show one editor label.");
  }
  if (!s.categoryIds.length && s.ranking !== "nearby" && s.ranking !== "featured" && s.ranking !== "editorial") {
    errors.push("Choose at least one category for this section.");
  }
  if (s.publishAt && s.unpublishAt && Date.parse(s.unpublishAt) <= Date.parse(s.publishAt)) {
    errors.push("The end time must be after the start time.");
  }
  return errors;
}

/** Whether a section is live at a given moment, from its status and schedule. */
export function isSectionLive(
  s: { status: SectionStatus; publishAt?: string | null; unpublishAt?: string | null },
  nowMs: number,
): boolean {
  if (s.status === "hidden" || s.status === "draft") return false;
  const start = s.publishAt ? Date.parse(s.publishAt) : null;
  const end = s.unpublishAt ? Date.parse(s.unpublishAt) : null;
  if (s.status === "scheduled" && (start === null || nowMs < start)) return false;
  if (start !== null && nowMs < start) return false;
  if (end !== null && nowMs >= end) return false;
  return true;
}

/** A section is shown only when it has at least its minimum number of items. */
export function sectionHasEnough<T>(items: T[], minItems: number): boolean {
  return items.length >= Math.max(1, minItems);
}

export type RankItem = {
  id: string;
  createdAtMs: number;
  featuredAtMs: number | null;
  comments: number;
  shares: number;
  recentViews: number; // views recorded in the last 24 hours (social_views rows)
  nearby: boolean; // true only when the viewer has chosen a location this item belongs to
};

/**
 * Orders items for a section. Every ranking names exactly one measure:
 *   featured        -> editor featuring time, newest first
 *   most_discussed  -> comment count
 *   most_shared     -> share count
 *   rising          -> views in the last 24 hours
 *   nearby          -> only items in the viewer's chosen locations
 *   newest          -> creation time
 * Items with zero of the measure are dropped for the measured rankings, so a section never
 * ranks by a count that was never recorded.
 */
export function rankItems(items: RankItem[], ranking: Ranking, limit: number): RankItem[] {
  let pool: RankItem[];
  switch (ranking) {
    case "featured":
      pool = items.filter((i) => i.featuredAtMs !== null).sort((a, b) => (b.featuredAtMs ?? 0) - (a.featuredAtMs ?? 0));
      break;
    case "most_discussed":
      pool = items.filter((i) => i.comments > 0).sort((a, b) => b.comments - a.comments || b.createdAtMs - a.createdAtMs);
      break;
    case "most_shared":
      pool = items.filter((i) => i.shares > 0).sort((a, b) => b.shares - a.shares || b.createdAtMs - a.createdAtMs);
      break;
    case "rising":
      pool = items.filter((i) => i.recentViews > 0).sort((a, b) => b.recentViews - a.recentViews || b.createdAtMs - a.createdAtMs);
      break;
    case "nearby":
      pool = items.filter((i) => i.nearby).sort((a, b) => b.createdAtMs - a.createdAtMs);
      break;
    default:
      pool = [...items].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }
  return pool.slice(0, Math.max(0, limit));
}
