/** Account, admin and writing screens: a refresh here could throw away typing. */
const NO_REFRESH = /^\/(desk|login|join|register|account|my-space|my-dashboard|dashboard|space-dashboard|author|employer|seeker|wallet|onboarding|complete-profile|reset-password|verify-account|verify-email|messages|embed|franchise-desk|claim)(\/|$)|\/(dashboard|compose|new|edit|create|boost|post|settings)(\/|$)|\.new$/;

/**
 * Every other page is for reading, including categories added later: the Home button
 * becomes Refresh there. Extra stories load on the home, list and article pages.
 */
export function feedFor(path: string): { canRefresh: boolean; endless: boolean; category: string } {
  const listed = /^\/(?:category|section)\/([^/]+)\/?$/.exec(path);
  const isList = path === "/" || !!listed || /^\/tag\/[^/]+\/?$/.test(path);
  let category = "";
  try {
    category = listed ? decodeURIComponent(listed[1]!) : "";
  } catch { /* badly encoded address */ }
  return { canRefresh: !NO_REFRESH.test(path), endless: isList || path.startsWith("/story/"), category };
}
