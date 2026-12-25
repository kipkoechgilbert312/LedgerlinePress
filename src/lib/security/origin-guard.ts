/**
 * Origin / CSRF-style checks for state-changing requests.
 * Browser fetches from other sites should not mutate data when Origin is present and wrong.
 */

export function assertSameOrigin(request: Request, allowedHosts?: string[]): void {
  const method = (request.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  if (!origin && !referer) {
    // Non-browser clients (curl, server-to-server) often omit Origin — allow but log-worthy
    return;
  }

  let host = "";
  try {
    host = new URL(request.url).host;
  } catch {
    throw new Error("Invalid request URL.");
  }

  const allow = new Set<string>([host, ...(allowedHosts || [])]);
  // Also allow apex/www swap if configured via env
  try {
    const envHost = String(process.env.PUBLIC_SITE_HOST || process.env.VITE_SITE_HOST || "").trim();
    if (envHost) allow.add(envHost.replace(/^https?:\/\//, "").split("/")[0]);
  } catch { /* */ }

  const check = (value: string) => {
    try {
      const u = new URL(value);
      if (!allow.has(u.host)) {
        throw new Error("Cross-origin request blocked.");
      }
    } catch (e: any) {
      if (String(e?.message || "").includes("Cross-origin")) throw e;
      throw new Error("Invalid origin.");
    }
  };

  if (origin) check(origin);
  else if (referer) check(referer);
}

export function clientIp(request: Request): string {
  const xf = request.headers.get("cf-connecting-ip")
    || request.headers.get("x-real-ip")
    || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  return (xf || "0.0.0.0").slice(0, 60);
}
