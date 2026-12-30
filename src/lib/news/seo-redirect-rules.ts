export type Redirect = { from_path: string; to_path: string };

const SAFE = /^\/(?!\/)[^\s\\?#]*$/;
const PROTECTED = /^\/($|desk|api|login)(\/|$)/;

export const trimSlash = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") || "/" : p);

/** Final destination for a path, following chains. "" when there is none or it loops. */
export function resolveRedirect(path: string, rules: readonly Redirect[]): string {
  const map = new Map(rules.map((r) => [r.from_path, r.to_path]));
  const seen = new Set([path]);
  let next = map.get(path);
  let target = "";
  while (next) {
    if (seen.has(next)) return "";
    seen.add(next);
    target = next;
    next = map.get(next);
  }
  return target;
}

/** Returns why a new redirect is unsafe, or "" when it is fine. */
export function redirectProblem(from: string, to: string, rules: readonly Redirect[]): string {
  if (!SAFE.test(from) || !SAFE.test(to)) return "Both addresses must be paths on this site, such as /old-page.";
  if (PROTECTED.test(from)) return "That page cannot be redirected.";
  const all = [...rules.filter((r) => r.from_path !== from), { from_path: from, to_path: to }];
  return resolveRedirect(from, all) ? "" : "That would create a redirect loop.";
}
