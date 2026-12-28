/**
 * Single source of truth for "which sign-in page belongs to this account type".
 * Used after registration, so a new account always lands on the right login page.
 * Unknown or missing types fall back to the main sign-in page, never to
 * "undefined" in a URL.
 */

export const LOGIN_PATH_BY_KIND: Readonly<Record<string, string>> = {
  subscriber: "/login",
  author: "/login/author",
  community_reporter: "/login/reporter",
  hope_contributor: "/login/hope",
  heartbridge: "/login/heartbridge",
  employer: "/login/employer",
  soko_seller: "/login/soko",
  career_seeker: "/login/seeker",
  savings: "/login/savings",
  business_connect: "/login/business",
  open_feed: "/login/open-feed",
  entertainment: "/login/entertainment",
  event_organizer: "/login/events",
  admin: "/login/admin",
};

export function loginPathFor(kind: string | null | undefined): string {
  const key = String(kind ?? "").trim();
  return Object.prototype.hasOwnProperty.call(LOGIN_PATH_BY_KIND, key) ? LOGIN_PATH_BY_KIND[key] : "/login";
}
