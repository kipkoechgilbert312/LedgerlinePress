/**
 * Server-side tenant resolution and query scoping helpers.
 * CRITICAL: every tenant-owned read/write must filter by tenant_id.
 */
import { getSql } from "@/lib/db";
import {
  PLATFORM_TENANT_ID,
  PLATFORM_TENANT_SLUG,
  type Tenant,
  type TenantResolution,
} from "./types";
import { subdomainFromHost, tenantSlugFromPath } from "./resolve";

function mapTenant(r: Record<string, any>): Tenant {
  return {
    id: String(r.id),
    slug: String(r.slug || ""),
    name: String(r.name || ""),
    displayName: String(r.display_name || r.name || ""),
    status: (r.status || "active") as Tenant["status"],
    plan: String(r.plan || "starter"),
    logoUrl: String(r.logo_url || ""),
    primaryColor: String(r.primary_color || ""),
    tagline: String(r.tagline || ""),
    customDomain: String(r.custom_domain || ""),
    subdomain: String(r.subdomain || ""),
    contactEmail: String(r.contact_email || ""),
    billingEmail: String(r.billing_email || ""),
    country: String(r.country || "Kenya"),
    timezone: String(r.timezone || "Africa/Nairobi"),
    currency: String(r.currency || "KES"),
    settingsJson: String(r.settings_json || "{}"),
    ownerUserId: String(r.owner_user_id || ""),
  };
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  if (!id) return null;
  try {
    const sql = await getSql();
    const rows = await sql`select * from tenants where id = ${id} and status = 'active' limit 1`;
    return rows[0] ? mapTenant(rows[0] as any) : null;
  } catch {
    return null;
  }
}

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const s = String(slug || "").toLowerCase().trim();
  if (!s) return null;
  try {
    const sql = await getSql();
    const rows = await sql`
      select * from tenants
      where status = 'active'
        and (slug = ${s} or subdomain = ${s})
      limit 1
    `;
    return rows[0] ? mapTenant(rows[0] as any) : null;
  } catch {
    return null;
  }
}

export async function getTenantByDomain(host: string): Promise<Tenant | null> {
  const h = String(host || "").split(":")[0].toLowerCase().trim();
  if (!h) return null;
  try {
    const sql = await getSql();
    const rows = await sql`
      select * from tenants
      where status = 'active' and custom_domain = ${h}
      limit 1
    `;
    return rows[0] ? mapTenant(rows[0] as any) : null;
  } catch {
    return null;
  }
}

export async function resolveTenantFromRequest(opts: {
  host?: string | null;
  pathname?: string | null;
  headerTenantId?: string | null;
  sessionTenantId?: string | null;
}): Promise<TenantResolution & { tenant: Tenant | null }> {
  const host = opts.host || "";
  const pathname = opts.pathname || "";

  // 1) Custom domain
  if (host) {
    const byDomain = await getTenantByDomain(host);
    if (byDomain) {
      return {
        tenantId: byDomain.id,
        slug: byDomain.slug,
        source: "domain",
        tenant: byDomain,
      };
    }
  }

  // 2) Subdomain
  const sub = subdomainFromHost(host);
  if (sub) {
    const bySub = await getTenantBySlug(sub);
    if (bySub) {
      return {
        tenantId: bySub.id,
        slug: bySub.slug,
        source: "subdomain",
        tenant: bySub,
      };
    }
  }

  // 3) Path /t/:slug
  const pathSlug = tenantSlugFromPath(pathname);
  if (pathSlug) {
    const byPath = await getTenantBySlug(pathSlug);
    if (byPath) {
      return {
        tenantId: byPath.id,
        slug: byPath.slug,
        source: "path",
        tenant: byPath,
      };
    }
  }

  // 4) Explicit header (API / preview)
  if (opts.headerTenantId) {
    const byHeader = await getTenantById(opts.headerTenantId);
    if (byHeader) {
      return {
        tenantId: byHeader.id,
        slug: byHeader.slug,
        source: "header",
        tenant: byHeader,
      };
    }
  }

  // 5) Session preference
  if (opts.sessionTenantId) {
    const bySession = await getTenantById(opts.sessionTenantId);
    if (bySession) {
      return {
        tenantId: bySession.id,
        slug: bySession.slug,
        source: "session",
        tenant: bySession,
      };
    }
  }

  // 6) Platform default
  const platform = await getTenantById(PLATFORM_TENANT_ID);
  return {
    tenantId: PLATFORM_TENANT_ID,
    slug: PLATFORM_TENANT_SLUG,
    source: "default",
    tenant: platform,
  };
}

/** Assert a row belongs to tenant — throw if not (never leak cross-tenant data). */
export function assertSameTenant(rowTenantId: string | null | undefined, tenantId: string, label = "Resource") {
  const a = String(rowTenantId || PLATFORM_TENANT_ID);
  const b = String(tenantId || PLATFORM_TENANT_ID);
  if (a !== b) {
    throw new Error(`${label} not found`);
  }
}

/** User is platform super-admin (cross-tenant). */
export async function isPlatformSuperAdmin(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;
  try {
    const sql = await getSql();
    const rows = await sql`
      select role from profiles where user_id = ${userId} or id = ${userId} limit 1
    `;
    const role = String((rows[0] as any)?.role || "");
    return role === "super_admin" || role === "admin";
  } catch {
    return false;
  }
}

/** Membership check for a tenant. */
export async function userBelongsToTenant(userId: string, tenantId: string): Promise<boolean> {
  if (!userId || !tenantId) return false;
  try {
    const sql = await getSql();
    const mem = await sql`
      select 1 from tenant_members
      where tenant_id = ${tenantId} and user_id = ${userId} and status = 'active'
      limit 1
    `;
    if (mem[0]) return true;
    // Fallback: profile home/tenant_id
    const p = await sql`
      select 1 from profiles
      where (user_id = ${userId} or id = ${userId})
        and (tenant_id = ${tenantId} or home_tenant_id = ${tenantId})
      limit 1
    `;
    return Boolean(p[0]);
  } catch {
    return false;
  }
}

export async function listTenantsForAdmin(): Promise<Tenant[]> {
  try {
    const sql = await getSql();
    const rows = await sql`select * from tenants where status <> 'deleted' order by name`;
    return rows.map((r: any) => mapTenant(r));
  } catch {
    return [];
  }
}

export async function createTenant(input: {
  name: string;
  slug: string;
  ownerUserId?: string;
  subdomain?: string;
  plan?: string;
  contactEmail?: string;
}): Promise<Tenant> {
  const sql = await getSql();
  const id = `tenant-${crypto.randomUUID().slice(0, 12)}`;
  const slug = String(input.slug || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  if (slug.length < 2) throw new Error("Tenant slug too short");
  const name = String(input.name || "").trim().slice(0, 120);
  if (name.length < 2) throw new Error("Tenant name required");
  await sql`
    insert into tenants (
      id, slug, name, display_name, status, plan, subdomain, contact_email, owner_user_id
    ) values (
      ${id}, ${slug}, ${name}, ${name}, 'active',
      ${(input.plan || "starter").slice(0, 32)},
      ${(input.subdomain || slug).slice(0, 48)},
      ${(input.contactEmail || "").slice(0, 120)},
      ${(input.ownerUserId || "").slice(0, 80)}
    )
  `;
  await sql`
    insert into tenant_settings (tenant_id, site_name, tagline)
    values (${id}, ${name}, '')
    on conflict (tenant_id) do nothing
  `;
  if (input.ownerUserId) {
    await sql`
      insert into tenant_members (id, tenant_id, user_id, role, status, joined_at)
      values (
        ${crypto.randomUUID()}, ${id}, ${input.ownerUserId}, 'owner', 'active', now()
      )
      on conflict (tenant_id, user_id) do nothing
    `;
  }
  const t = await getTenantById(id);
  if (!t) throw new Error("Tenant create failed");
  return t;
}
