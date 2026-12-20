/**
 * Communities (Phase 2). Pure rules: no database, no framework.
 * A community is either interest-based (needs a category) or location-based (needs a location).
 * A category on its own is never a community.
 */

export const COMMUNITY_KINDS = ["interest", "location"] as const;
export type CommunityKind = (typeof COMMUNITY_KINDS)[number];

export function slugify(name: string): string {
  return String(name || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export type CommunityInput = { name: string; description: string; kind: string; categoryId: string; locationId: string };

export function validateCommunity(i: CommunityInput): string[] {
  const errs: string[] = [];
  const name = String(i.name || "").trim();
  if (name.length < 3 || name.length > 60) errs.push("Name must be 3 to 60 characters.");
  if (String(i.description || "").trim().length > 300) errs.push("Description must be 300 characters or fewer.");
  if (!(COMMUNITY_KINDS as readonly string[]).includes(i.kind)) errs.push("Choose interest or location.");
  if (i.kind === "interest" && !i.categoryId) errs.push("An interest community needs a topic (category).");
  if (i.kind === "location" && !i.locationId) errs.push("A location community needs a location.");
  if (slugify(name).length < 3) errs.push("The name must contain letters or numbers.");
  return errs;
}

export function followAllowed(status: string): boolean {
  return status === "active";
}

/** Notifications for new updates are on unless a member switches them off. */
export function notifyDefault(value: unknown): boolean {
  return value !== false;
}

/** How alike two communities are, for "communities you may like". Shared topic and place count most. */
export function similarityScore(
  target: { kind: string; categoryId: string; locationId: string },
  candidate: { kind: string; categoryId: string; locationId: string },
): number {
  let score = 0;
  if (candidate.categoryId && candidate.categoryId === target.categoryId) score += 3;
  if (candidate.locationId && candidate.locationId === target.locationId) score += 3;
  if (candidate.kind === target.kind) score += 1;
  return score;
}

/** Feed cursors are ISO timestamps of the last item shown. */
export function cursorOk(cursor: string): boolean {
  if (!cursor) return true;
  return !Number.isNaN(Date.parse(cursor));
}

/** Who may create or edit communities. Members never can. */
export function canManageCommunities(role: string): boolean {
  return ["admin", "super_admin", "editor"].includes(String(role || "").toLowerCase());
}
