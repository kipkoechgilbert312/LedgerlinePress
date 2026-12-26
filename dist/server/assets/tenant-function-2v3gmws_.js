import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as PLATFORM_TENANT_ID } from "./types-ClB7Um9g.js";
//#region src/lib/tenant/tenant-function.ts?tss-serverfn-split
/**
* Client-callable tenant APIs.
*/
var server = () => import("./context.server-C5T7tLIp.js").then((n) => n.t);
var resolveCurrentTenantFn_createServerFn_handler = createServerRpc({
	id: "9b9aca38d5bf3ca611ec84fd12e36ae19c97765c192f757aeb0cfbb1f1ecc354",
	name: "resolveCurrentTenantFn",
	filename: "src/lib/tenant/tenant-function.ts"
}, (opts) => resolveCurrentTenantFn.__executeServer(opts));
var resolveCurrentTenantFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(resolveCurrentTenantFn_createServerFn_handler, async ({ data }) => {
	const mod = await server();
	const host = data?.host || (typeof process !== "undefined" ? process.env.VITE_SITE_HOST || "" : "");
	const resolved = await mod.resolveTenantFromRequest({
		host: host || data?.host,
		pathname: data?.pathname || "/",
		headerTenantId: data?.tenantId
	});
	return {
		tenantId: resolved.tenantId || "tenant-ledgerline",
		slug: resolved.slug,
		source: resolved.source,
		tenant: resolved.tenant
	};
});
var listTenantsAdminFn_createServerFn_handler = createServerRpc({
	id: "d376b017dde020707908e646c9bc25458b594a3a109d7729efe59a333b6a7202",
	name: "listTenantsAdminFn",
	filename: "src/lib/tenant/tenant-function.ts"
}, (opts) => listTenantsAdminFn.__executeServer(opts));
var listTenantsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listTenantsAdminFn_createServerFn_handler, async ({ context }) => {
	const mod = await server();
	const uid = context?.userId || context?.user?.id;
	if (!await mod.isPlatformSuperAdmin(uid)) throw new Error("Platform admin only");
	return { tenants: await mod.listTenantsForAdmin() };
});
var createTenantAdminFn_createServerFn_handler = createServerRpc({
	id: "e3e2a2ca01859ff254a04645b3be2d7c9b4af7f005effc3466def126b41ea408",
	name: "createTenantAdminFn",
	filename: "src/lib/tenant/tenant-function.ts"
}, (opts) => createTenantAdminFn.__executeServer(opts));
var createTenantAdminFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createTenantAdminFn_createServerFn_handler, async ({ context, data }) => {
	const mod = await server();
	const uid = context?.userId || context?.user?.id;
	if (!await mod.isPlatformSuperAdmin(uid)) throw new Error("Platform admin only");
	return { tenant: await mod.createTenant({
		name: data.name,
		slug: data.slug,
		subdomain: data.subdomain,
		contactEmail: data.contactEmail,
		plan: data.plan,
		ownerUserId: uid
	}) };
});
var getTenantPublicFn_createServerFn_handler = createServerRpc({
	id: "eef0069d89bc54779f616caa9780e9d61ef248ea500bc844fda9c5eac09283ec",
	name: "getTenantPublicFn",
	filename: "src/lib/tenant/tenant-function.ts"
}, (opts) => getTenantPublicFn.__executeServer(opts));
var getTenantPublicFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getTenantPublicFn_createServerFn_handler, async ({ data }) => {
	const mod = await server();
	if (data.id) return { tenant: await mod.getTenantById(data.id) };
	if (data.slug) return { tenant: await mod.getTenantBySlug(data.slug) };
	return { tenant: await mod.getTenantById(PLATFORM_TENANT_ID) };
});
//#endregion
export { createTenantAdminFn_createServerFn_handler, getTenantPublicFn_createServerFn_handler, listTenantsAdminFn_createServerFn_handler, resolveCurrentTenantFn_createServerFn_handler };

//# sourceMappingURL=tenant-function-2v3gmws_.js.map