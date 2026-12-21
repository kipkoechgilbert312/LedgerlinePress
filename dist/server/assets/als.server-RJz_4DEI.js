import "./types-ClB7Um9g.js";
import { AsyncLocalStorage } from "node:async_hooks";
//#region src/lib/tenant/als.server.ts
/**
* Request-scoped tenant id via AsyncLocalStorage.
* All server handlers should call runWithTenant / setRequestTenant early.
*/
var als = new AsyncLocalStorage();
async function runWithTenantAsync(tenantId, slug, fn) {
	return als.run({
		tenantId: tenantId || "tenant-ledgerline",
		slug: slug || "ledgerline"
	}, fn);
}
function getRequestTenantId() {
	return als.getStore()?.tenantId || "tenant-ledgerline";
}
//#endregion
export { runWithTenantAsync as n, getRequestTenantId as t };

//# sourceMappingURL=als.server-RJz_4DEI.js.map