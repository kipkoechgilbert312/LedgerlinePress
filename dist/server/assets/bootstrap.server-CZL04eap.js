import "./types-ClB7Um9g.js";
import { n as runWithTenantAsync } from "./als.server-RJz_4DEI.js";
import { n as resolveTenantFromRequest } from "./context.server-BapJ_p0L.js";
//#region src/lib/tenant/bootstrap.server.ts
/**
* Resolve tenant from host/path/header and run handler inside ALS scope.
* Call from any public loader/server fn that lists content.
*/
async function withResolvedTenant(opts, fn) {
	const resolved = await resolveTenantFromRequest({
		host: opts.host,
		pathname: opts.pathname,
		headerTenantId: opts.tenantId
	});
	const tid = resolved.tenantId || "tenant-ledgerline";
	return runWithTenantAsync(tid, resolved.slug, () => fn(tid));
}
//#endregion
export { withResolvedTenant };

//# sourceMappingURL=bootstrap.server-CZL04eap.js.map