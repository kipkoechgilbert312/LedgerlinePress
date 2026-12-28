/**
 * My Space (decision 4): one contextual destination in the mobile bottom bar. It
 * follows the reader's active roles. Multiple roles go to a single page that lists
 * all of them; no role removes access to public services.
 */

export type SpaceDestination = { role: string; label: string; href: string };

export const SPACE_DESTINATIONS: Readonly<Record<string, SpaceDestination>> = {
  reader: { role: "reader", label: "Saved items and activity", href: "/bookmarks" },
  author: { role: "author", label: "Your stories and earnings", href: "/author/dashboard" },
  reporter: { role: "reporter", label: "Your reporting", href: "/reporters/dashboard" },
  employer: { role: "employer", label: "Your job listings and applications", href: "/employer/dashboard" },
  organiser: { role: "organiser", label: "Your events and bookings", href: "/events/dashboard" },
};

/** Where the My Space tab goes for these roles. */
export function mySpaceTarget(roles: readonly string[]): string {
  const known = roles.filter((r) => SPACE_DESTINATIONS[r]);
  if (known.length === 0) return "/my-space";
  if (known.length === 1) return SPACE_DESTINATIONS[known[0]].href;
  return "/my-space";
}

/** Every destination the reader can open, for the My Space page. Reader is always first. */
export function mySpaceList(roles: readonly string[]): SpaceDestination[] {
  const order = ["reader", "author", "reporter", "employer", "organiser"];
  return order.filter((r) => roles.includes(r)).map((r) => SPACE_DESTINATIONS[r]);
}
