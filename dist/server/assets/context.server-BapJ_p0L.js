import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { n as PLATFORM_TENANT_SLUG, t as PLATFORM_TENANT_ID } from "./types-ClB7Um9g.js";
//#region src/lib/tenant/resolve.ts
var RESERVED = /* @__PURE__ */ new Set([
	"www",
	"app",
	"api",
	"admin",
	"static",
	"cdn",
	"mail",
	"ftp",
	"localhost"
]);
function subdomainFromHost(host) {
	const h = String(host || "").split(":")[0].toLowerCase().trim();
	if (!h || h === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(h)) return null;
	const parts = h.split(".");
	if (parts.length >= 3) {
		const sub = parts[0];
		if (sub && !RESERVED.has(sub)) return sub;
	}
	return null;
}
function tenantSlugFromPath(pathname) {
	const m = String(pathname || "").match(/^\/t\/([a-z0-9][a-z0-9-]{1,62})(?:\/|$)/i);
	return m ? m[1].toLowerCase() : null;
}
//#endregion
//#region src/lib/tenant/context.server.ts
/**
* Server-side tenant resolution and query scoping helpers.
* CRITICAL: every tenant-owned read/write must filter by tenant_id.
*/
var context_server_exports = /* @__PURE__ */ __exportAll({
	assertSameTenant: () => assertSameTenant,
	createTenant: () => createTenant,
	getTenantByDomain: () => getTenantByDomain,
	getTenantById: () => getTenantById,
	getTenantBySlug: () => getTenantBySlug,
	isPlatformSuperAdmin: () => isPlatformSuperAdmin,
	listTenantsForAdmin: () => listTenantsForAdmin,
	resolveTenantFromRequest: () => resolveTenantFromRequest,
	userBelongsToTenant: () => userBelongsToTenant
});
function mapTenant(r) {
	return {
		id: String(r.id),
		slug: String(r.slug || ""),
		name: String(r.name || ""),
		displayName: String(r.display_name || r.name || ""),
		status: r.status || "active",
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
		ownerUserId: String(r.owner_user_id || "")
	};
}
async function getTenantById(id) {
	if (!id) return null;
	try {
		const rows = await (await getSql())`select * from tenants where id = ${id} and status = 'active' limit 1`;
		return rows[0] ? mapTenant(rows[0]) : null;
	} catch {
		return null;
	}
}
async function getTenantBySlug(slug) {
	const s = String(slug || "").toLowerCase().trim();
	if (!s) return null;
	try {
		const rows = await (await getSql())`
      select * from tenants
      where status = 'active'
        and (slug = ${s} or subdomain = ${s})
      limit 1
    `;
		return rows[0] ? mapTenant(rows[0]) : null;
	} catch {
		return null;
	}
}
async function getTenantByDomain(host) {
	const h = String(host || "").split(":")[0].toLowerCase().trim();
	if (!h) return null;
	try {
		const rows = await (await getSql())`
      select * from tenants
      where status = 'active' and custom_domain = ${h}
      limit 1
    `;
		return rows[0] ? mapTenant(rows[0]) : null;
	} catch {
		return null;
	}
}
async function resolveTenantFromRequest(opts) {
	const host = opts.host || "";
	const pathname = opts.pathname || "";
	if (host) {
		const byDomain = await getTenantByDomain(host);
		if (byDomain) return {
			tenantId: byDomain.id,
			slug: byDomain.slug,
			source: "domain",
			tenant: byDomain
		};
	}
	const sub = subdomainFromHost(host);
	if (sub) {
		const bySub = await getTenantBySlug(sub);
		if (bySub) return {
			tenantId: bySub.id,
			slug: bySub.slug,
			source: "subdomain",
			tenant: bySub
		};
	}
	const pathSlug = tenantSlugFromPath(pathname);
	if (pathSlug) {
		const byPath = await getTenantBySlug(pathSlug);
		if (byPath) return {
			tenantId: byPath.id,
			slug: byPath.slug,
			source: "path",
			tenant: byPath
		};
	}
	if (opts.headerTenantId) {
		const byHeader = await getTenantById(opts.headerTenantId);
		if (byHeader) return {
			tenantId: byHeader.id,
			slug: byHeader.slug,
			source: "header",
			tenant: byHeader
		};
	}
	if (opts.sessionTenantId) {
		const bySession = await getTenantById(opts.sessionTenantId);
		if (bySession) return {
			tenantId: bySession.id,
			slug: bySession.slug,
			source: "session",
			tenant: bySession
		};
	}
	const platform = await getTenantById(PLATFORM_TENANT_ID);
	return {
		tenantId: PLATFORM_TENANT_ID,
		slug: PLATFORM_TENANT_SLUG,
		source: "default",
		tenant: platform
	};
}
/** Assert a row belongs to tenant — throw if not (never leak cross-tenant data). */
function assertSameTenant(rowTenantId, tenantId, label = "Resource") {
	if (String(rowTenantId || "tenant-ledgerline") !== String(tenantId || "tenant-ledgerline")) throw new Error(`${label} not found`);
}
/** User is platform super-admin (cross-tenant). */
async function isPlatformSuperAdmin(userId) {
	if (!userId) return false;
	try {
		const rows = await (await getSql())`
      select role from profiles where user_id = ${userId} or id = ${userId} limit 1
    `;
		const role = String(rows[0]?.role || "");
		return role === "super_admin" || role === "admin";
	} catch {
		return false;
	}
}
/** Membership check for a tenant. */
async function userBelongsToTenant(userId, tenantId) {
	if (!userId || !tenantId) return false;
	try {
		const sql = await getSql();
		if ((await sql`
      select 1 from tenant_members
      where tenant_id = ${tenantId} and user_id = ${userId} and status = 'active'
      limit 1
    `)[0]) return true;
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
async function listTenantsForAdmin() {
	try {
		return (await (await getSql())`select * from tenants where status <> 'deleted' order by name`).map((r) => mapTenant(r));
	} catch {
		return [];
	}
}
async function createTenant(input) {
	const sql = await getSql();
	const id = `tenant-${crypto.randomUUID().slice(0, 12)}`;
	const slug = String(input.slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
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
	if (input.ownerUserId) await sql`
      insert into tenant_members (id, tenant_id, user_id, role, status, joined_at)
      values (
        ${crypto.randomUUID()}, ${id}, ${input.ownerUserId}, 'owner', 'active', now()
      )
      on conflict (tenant_id, user_id) do nothing
    `;
	const t = await getTenantById(id);
	if (!t) throw new Error("Tenant create failed");
	return t;
}
//#endregion
export { resolveTenantFromRequest as n, context_server_exports as t };

//# sourceMappingURL=context.server-BapJ_p0L.js.map