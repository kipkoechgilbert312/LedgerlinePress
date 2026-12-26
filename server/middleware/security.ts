/** Security headers and cross-site request blocking for every response. */
interface Ev {
  url: URL;
  req: { method: string; headers: Headers };
}

export default async function security(event: Ev, next: () => unknown | Promise<unknown>) {
  const h = event.req.headers;
  const path = event.url.pathname;
  const origin = h.get("origin");
  const method = event.req.method.toUpperCase();

  // CSRF: a signed-in browser may only change data from this site.
  // Payment webhooks send no cookie, so they are unaffected.
  if (!["GET", "HEAD", "OPTIONS"].includes(method) && origin && h.get("cookie")) {
    const allowed = [event.url.host, h.get("host"), h.get("x-forwarded-host")];
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      /* "null" or malformed origin is rejected */
    }
    if (!allowed.includes(originHost)) return new Response("Cross-origin request blocked", { status: 403 });
  }

  const res = await next();
  if (!(res instanceof Response)) return res;
  const headers = new Headers(res.headers);
  const set = (k: string, v: string) => {
    if (!headers.has(k)) headers.set(k, v);
  };
  set("X-Content-Type-Options", "nosniff");
  set("Referrer-Policy", "strict-origin-when-cross-origin");
  set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(self), payment=(self)");
  if (!path.startsWith("/embed/")) set("X-Frame-Options", "SAMEORIGIN");
  if (h.get("x-forwarded-proto") === "https" || event.url.protocol === "https:") {
    set("Strict-Transport-Security", "max-age=31536000");
  }
  // Never let a shared cache store API or signed-in responses.
  if (path.startsWith("/api/") || headers.has("set-cookie")) {
    headers.set("Cache-Control", "private, no-store");
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
