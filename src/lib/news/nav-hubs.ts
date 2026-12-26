/**
 * Hub pages the admin can enable, disable or delete in the navigation.
 * A hub on the homepage shows only while an enabled nav link exists for its href.
 */
export const NAV_CONTROLLED_HUBS: readonly string[] = [
  "/",
  "/discover",
  "/reporters",
  "/open-feed",
  "/headlines",
  "/business",
  "/quiz",
  "/events",
  "/directory",
  "/courses",
  "/jobs",
  "/predictions",
  "/entertainment",
  "/services",
  "/career-resources",
  "/heartbridge",
  "/hope",
  "/recipes",
  "/tools",
  "/promote",
];

/** true = show. Non-hub links are never hidden by this rule. */
export function hubVisible(href: string, enabled: string[] | null | undefined): boolean {
  if (!NAV_CONTROLLED_HUBS.includes(href)) return true;
  if (enabled == null) return true; // lookup failed: never blank the page
  return enabled.includes(href);
}
