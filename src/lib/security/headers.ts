/**
 * Security response headers for public HTML and API responses.
 * Helps with clickjacking, MIME sniffing, XSS filter baselines, and referrer leakage.
 */

export type HeaderMap = Record<string, string>;

/** Baseline headers safe for almost every response. */
export function baseSecurityHeaders(): HeaderMap {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-XSS-Protection": "0", // modern browsers use CSP; legacy header can cause issues
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(self), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
    "Cross-Origin-Resource-Policy": "same-site",
  };
}

/**
 * Content-Security-Policy tuned for a news site with optional ad partners and S3 media.
 * Keep relatively permissive for third-party embeds but block inline script where possible
 * is hard with many frameworks — we still forbid object/embed and restrict base-uri.
 */
export function contentSecurityPolicy(opts?: { reportOnly?: boolean }): HeaderMap {
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-src 'self' https:",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "font-src 'self' data: https:",
    "style-src 'self' 'unsafe-inline' https:",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:", // Start/Vite often need inline in prod hydration
    "connect-src 'self' https: wss:",
    "worker-src 'self' blob:",
    "upgrade-insecure-requests",
  ].join("; ");
  const key = opts?.reportOnly ? "Content-Security-Policy-Report-Only" : "Content-Security-Policy";
  return { [key]: directives };
}

export function applySecurityHeaders(headers: Headers, opts?: { csp?: boolean; reportOnly?: boolean }) {
  const all = {
    ...baseSecurityHeaders(),
    ...(opts?.csp === false ? {} : contentSecurityPolicy({ reportOnly: opts?.reportOnly })),
  };
  for (const [k, v] of Object.entries(all)) {
    if (!headers.has(k)) headers.set(k, v);
  }
}

/** Merge into a plain object for Response constructors. */
export function withSecurityHeaders(init?: HeadersInit, opts?: { csp?: boolean }): Headers {
  const h = new Headers(init || {});
  applySecurityHeaders(h, opts);
  return h;
}
