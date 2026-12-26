/**
 * Hub pages the admin can enable, disable or delete in the navigation.
 * A hub on the homepage shows only while an enabled nav link exists for its href.
 */
export const NAV_CONTROLLED_HUBS: readonly string[] = [
  "/",
  "/reporters",
  "/open-feed",
  "/jobs",
  "/classifieds",
  "/directory",
  "/courses",
  "/events",
  "/quiz",
  "/services/cv-builder",
  "/heartbridge/home",
  "/tools",
  "/promote",
  "/hope",
  "/recipes",
];

/** true = show. Non-hub links are never hidden by this rule. */
export function hubVisible(href: string, enabled: string[] | null | undefined): boolean {
  if (!NAV_CONTROLLED_HUBS.includes(href)) return true;
  if (enabled == null) return true; // lookup failed: never blank the page
  return enabled.includes(href);
}
