/**
 * Pure types and helpers for the owner's contribution summary. This file is safe to
 * import from client components. The database queries live in my-contributions.server.ts.
 */

export type MyContributions = {
  published: number;
  pending: number;
  drafts: number;
  revision: number;
  rejected: number;
  earningsCents: number;
  last30Cents: number;
  recent: { title: string; slug: string; status: string }[];
};

export const EMPTY_CONTRIBUTIONS: MyContributions = {
  published: 0,
  pending: 0,
  drafts: 0,
  revision: 0,
  rejected: 0,
  earningsCents: 0,
  last30Cents: 0,
  recent: [],
};

/** True when the user has anything to show. Empty personal sections are never rendered. */
export function hasContributions(c: MyContributions): boolean {
  return c.published + c.pending + c.drafts + c.revision + c.rejected > 0 || c.earningsCents > 0;
}
