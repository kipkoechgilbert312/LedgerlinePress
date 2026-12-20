/**
 * Resolve which tenant is active for a request.
 * Order: custom domain → subdomain → /t/:slug path → x-tenant-id header → session → platform default.
 */
import { PLATFORM_TENANT_ID, PLATFORM_TENANT_SLUG, type TenantResolution } from "./types";

const RESERVED = new Set([
  "www",
  "app",
  "api",
  "admin",
  "static",
  "cdn",
  "mail",
  "ftp",
  "localhost",
]);

export function subdomainFromHost(host: string): string | null {
  const h = String(host || "")
    .split(":")[0]
    .toLowerCase()
    .trim();
  if (!h || h === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(h)) return null;
  const parts = h.split(".");
  // nairobi.ledgerlinepress.com → nairobi
  if (parts.length >= 3) {
    const sub = parts[0];
    if (sub && !RESERVED.has(sub)) return sub;
  }
  return null;
}

export function tenantSlugFromPath(pathname: string): string | null {
  const m = String(pathname || "").match(/^\/t\/([a-z0-9][a-z0-9-]{1,62})(?:\/|$)/i);
  return m ? m[1].toLowerCase() : null;
}

/** Client-side hint only — server must re-resolve from host/path/DB. */
export function resolveTenantClientHints(): TenantResolution {
  if (typeof window === "undefined") {
    return { tenantId: PLATFORM_TENANT_ID, slug: PLATFORM_TENANT_SLUG, source: "default" };
  }
  try {
    const pathSlug = tenantSlugFromPath(window.location.pathname);
    if (pathSlug) {
      return { tenantId: "", slug: pathSlug, source: "path" };
    }
    const sub = subdomainFromHost(window.location.host);
    if (sub) {
      return { tenantId: "", slug: sub, source: "subdomain" };
    }
    const stored = sessionStorage.getItem("ll-tenant-id");
    const storedSlug = sessionStorage.getItem("ll-tenant-slug");
    if (stored) {
      return {
        tenantId: stored,
        slug: storedSlug || PLATFORM_TENANT_SLUG,
        source: "session",
      };
    }
  } catch {
    /* */
  }
  return { tenantId: PLATFORM_TENANT_ID, slug: PLATFORM_TENANT_SLUG, source: "default" };
}
