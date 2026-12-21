import "./types-ClB7Um9g.js";
import { t as getRequestTenantId } from "./als.server-RJz_4DEI.js";
//#region src/lib/tenant/scope.server.ts
/**
* SQL isolation helpers — always prefer these over ad-hoc tenant filters.
* When multi-tenant migration (0164) has not been applied, callers that hit
* "column tenant_id does not exist" should fall back to unscoped queries.
*/
/** Current tenant for writes (never null). */
function tenantIdForWrite() {
	return getRequestTenantId() || "tenant-ledgerline";
}
/**
* Articles/jobs visibility:
* - On platform tenant: show platform content (tenant-ledgerline)
* - On org tenant: show only that org's rows
*/
function tenantIdForRead() {
	return getRequestTenantId() || "tenant-ledgerline";
}
/** SQL fragment for articles alias `a` (string concat queries). */
function articlesTenantClause(alias = "a") {
	return ` and ${alias}.tenant_id = '${tenantIdForRead().replace(/'/g, "''")}' `;
}
//#endregion
export { tenantIdForRead as n, tenantIdForWrite as r, articlesTenantClause as t };

//# sourceMappingURL=scope.server-DIgXTTUm.js.map