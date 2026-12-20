/**
 * SQL isolation helpers — always prefer these over ad-hoc tenant filters.
 * When multi-tenant migration (0164) has not been applied, callers that hit
 * "column tenant_id does not exist" should fall back to unscoped queries.
 */
import { PLATFORM_TENANT_ID } from "./types";
import { getRequestTenantId } from "./als.server";

/** Current tenant for writes (never null). */
export function tenantIdForWrite(): string {
  return getRequestTenantId() || PLATFORM_TENANT_ID;
}

/**
 * Articles/jobs visibility:
 * - On platform tenant: show platform content (tenant-ledgerline)
 * - On org tenant: show only that org's rows
 */
export function tenantIdForRead(): string {
  return getRequestTenantId() || PLATFORM_TENANT_ID;
}

/** SQL fragment for articles alias `a` (string concat queries). */
export function articlesTenantClause(alias = "a"): string {
  const tid = tenantIdForRead().replace(/'/g, "''");
  return ` and ${alias}.tenant_id = '${tid}' `;
}

/** SQL fragment for jobs alias `j`. */
export function jobsTenantClause(alias = "j"): string {
  const tid = tenantIdForRead().replace(/'/g, "''");
  return ` and ${alias}.tenant_id = '${tid}' `;
}

export function profilesTenantClause(alias = "p"): string {
  const tid = tenantIdForRead().replace(/'/g, "''");
  // Members may still browse platform profiles; scope authors of this tenant
  return ` and (${alias}.tenant_id = '${tid}' or ${alias}.home_tenant_id = '${tid}') `;
}

/** True when a Postgres error is about a missing tenant_id (or home_tenant_id) column. */
export function isMissingTenantColumnError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || "");
  return /tenant_id|home_tenant_id|column .* does not exist/i.test(msg);
}
