/**
 * Contributor Studio rules. Pure: no database, no framework.
 * Nothing in this module publishes content. It decides what a contributor may do; staff decide what is published.
 */

export const STUDIO_LIMITS = {
  perHour: 5,
  perDay: 20,
  scheduleMinMinutes: 5,
  scheduleMaxDays: 90,
} as const;

export type PostStatus = "draft" | "pending" | "scheduled" | "published" | "rejected" | "deleted";

/** Submission caps. Staff are not capped. Edits and drafts do not count. */
export function submissionAllowed(c: { submittedLastHour: number; submittedLastDay: number; isStaff: boolean }): { ok: boolean; reason: string } {
  if (c.isStaff) return { ok: true, reason: "" };
  if (c.submittedLastHour >= STUDIO_LIMITS.perHour) {
    return { ok: false, reason: "You have submitted several updates in the last hour. Try again a little later." };
  }
  if (c.submittedLastDay >= STUDIO_LIMITS.perDay) {
    return { ok: false, reason: "You have reached the daily limit for submitted updates. Try again tomorrow." };
  }
  return { ok: true, reason: "" };
}

export function scheduleErrors(scheduledFor: string | null, nowMs: number): string[] {
  if (!scheduledFor) return ["Choose a publish time."];
  const t = Date.parse(scheduledFor);
  if (Number.isNaN(t)) return ["Choose a valid publish time."];
  if (t < nowMs + STUDIO_LIMITS.scheduleMinMinutes * 60_000) {
    return [`Pick a time at least ${STUDIO_LIMITS.scheduleMinMinutes} minutes ahead.`];
  }
  if (t > nowMs + STUDIO_LIMITS.scheduleMaxDays * 86_400_000) {
    return [`Schedule up to ${STUDIO_LIMITS.scheduleMaxDays} days ahead.`];
  }
  return [];
}

/** An approved update goes live now, or waits for its scheduled time. */
export function approvalStatus(scheduledFor: string | null, nowMs: number): "scheduled" | "published" {
  if (scheduledFor && Date.parse(scheduledFor) > nowMs) return "scheduled";
  return "published";
}

/** A photo needs a declaration that the contributor owns the rights to it. */
export function copyrightOk(imageUrl: string, declared: boolean): boolean {
  return !imageUrl || declared;
}

export function rejectionReasonOk(reason: string): boolean {
  const n = String(reason || "").trim().length;
  return n >= 10 && n <= 500;
}

export function reasonLengthOk(reason: string, min: number, max: number): boolean {
  const n = String(reason || "").trim().length;
  return n >= min && n <= max;
}

/** Only the author can pin, and only a published update. One pin per contributor. */
export function canPin(p: { status: PostStatus; ownerId: string; userId: string }): boolean {
  return p.ownerId === p.userId && p.status === "published";
}

export function canAppeal(p: { status: PostStatus; isAuthor: boolean; hasOpenAppeal: boolean }): { ok: boolean; reason: string } {
  if (!p.isAuthor) return { ok: false, reason: "Only the author can appeal." };
  if (p.status !== "rejected") return { ok: false, reason: "Only a rejected update can be appealed." };
  if (p.hasOpenAppeal) return { ok: false, reason: "This update already has an open appeal." };
  return { ok: true, reason: "" };
}

/** An appeal is decided once, and never by the moderator who rejected the update. */
export function canDecideAppeal(p: { appealStatus: string; reviewerId: string | null; deciderId: string }): { ok: boolean; reason: string } {
  if (p.appealStatus !== "open") return { ok: false, reason: "This appeal has already been decided." };
  if (p.reviewerId && p.reviewerId === p.deciderId) {
    return { ok: false, reason: "A different moderator must decide an appeal." };
  }
  return { ok: true, reason: "" };
}

/** Upheld keeps the rejection. Overturned returns the update to the queue for a fresh approval. Never published directly. */
export function appealOutcomeStatus(outcome: "upheld" | "overturned"): PostStatus {
  return outcome === "overturned" ? "pending" : "rejected";
}

/** Any edit to a public or pending update returns it to review. Drafts stay drafts. */
export function statusAfterEdit(status: PostStatus): PostStatus {
  return status === "draft" ? "draft" : "pending";
}

export function isEditable(status: PostStatus): boolean {
  return status !== "deleted";
}

/** Percentage change between two periods. Null when there is nothing to compare with. */
export function periodChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

// ---- Photos and paragraphs ----

export const MAX_PHOTOS = 3;
export type PhotoInput = { url: string; placement: number; copyrightDeclared: boolean };

/** Keeps paragraph breaks, collapses spaces and runs of blank lines. */
export function normaliseBody(raw: string): string {
  return String(raw || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function splitParagraphs(body: string): string[] {
  return String(body || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

/** Uploaded photos are served from our own origin (/…) or from https. Protocol-relative links are refused. */
export function isSafePhotoLink(url: string): boolean {
  return /^https:\/\//.test(url) || /^\/(?!\/)/.test(url);
}

export function photosErrors(photos: PhotoInput[], paragraphCount: number): string[] {
  const errs: string[] = [];
  if (photos.length > MAX_PHOTOS) errs.push(`Attach up to ${MAX_PHOTOS} photos.`);
  for (const p of photos) {
    if (!isSafePhotoLink(p.url)) errs.push("A photo could not be read. Upload it again.");
    if (!Number.isInteger(p.placement) || p.placement < 0 || (paragraphCount > 0 && p.placement > paragraphCount)) {
      errs.push("A photo is placed outside the text. Choose a position between paragraphs.");
    }
    if (!p.copyrightDeclared) errs.push("Confirm you took the photos or have the right to share them.");
  }
  return errs;
}

/** Display order: by placement, then the order they were added. */
export function orderPhotos(photos: PhotoInput[]): PhotoInput[] {
  return photos
    .map((p, i) => ({ p, i }))
    .sort((a, b) => a.p.placement - b.p.placement || a.i - b.i)
    .map((x) => x.p);
}
