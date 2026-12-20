import { resolveTenantFromRequest } from "./context.server";
import { runWithTenantAsync, getRequestTenantId } from "./als.server";
import { PLATFORM_TENANT_ID } from "./types";

/**
 * Resolve tenant from host/path/header and run handler inside ALS scope.
 * Call from any public loader/server fn that lists content.
 */
export async function withResolvedTenant<T>(
  opts: {
    host?: string | null;
    pathname?: string | null;
    tenantId?: string | null;
  },
  fn: (tenantId: string) => Promise<T>,
): Promise<T> {
  const resolved = await resolveTenantFromRequest({
    host: opts.host,
    pathname: opts.pathname,
    headerTenantId: opts.tenantId,
  });
  const tid = resolved.tenantId || PLATFORM_TENANT_ID;
  return runWithTenantAsync(tid, resolved.slug, () => fn(tid));
}

export { getRequestTenantId };
