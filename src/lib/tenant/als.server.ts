/**
 * Request-scoped tenant id via AsyncLocalStorage.
 * All server handlers should call runWithTenant / setRequestTenant early.
 */
import { AsyncLocalStorage } from "node:async_hooks";
import { PLATFORM_TENANT_ID } from "./types";

type Store = { tenantId: string; slug: string };

const als = new AsyncLocalStorage<Store>();

export function runWithTenant<T>(tenantId: string, slug: string, fn: () => T): T {
  return als.run(
    { tenantId: tenantId || PLATFORM_TENANT_ID, slug: slug || "ledgerline" },
    fn,
  );
}

export async function runWithTenantAsync<T>(
  tenantId: string,
  slug: string,
  fn: () => Promise<T>,
): Promise<T> {
  return als.run({ tenantId: tenantId || PLATFORM_TENANT_ID, slug: slug || "ledgerline" }, fn);
}

export function setRequestTenant(tenantId: string, slug?: string) {
  const cur = als.getStore();
  if (cur) {
    cur.tenantId = tenantId || PLATFORM_TENANT_ID;
    if (slug) cur.slug = slug;
  }
}

export function getRequestTenantId(): string {
  return als.getStore()?.tenantId || PLATFORM_TENANT_ID;
}

export function getRequestTenantSlug(): string {
  return als.getStore()?.slug || "ledgerline";
}
