import { createServerFn } from "@tanstack/react-start";
import { fetchHome } from "./store.server";
import { emptyHome } from "./safe-chrome";
import { withResolvedTenant } from "@/lib/tenant/bootstrap.server";
import { PLATFORM_TENANT_ID } from "@/lib/tenant/types";

async function hostFromRequest(): Promise<{ host: string; pathname: string }> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const host = String(req.headers.get("x-forwarded-host") || req.headers.get("host") || "");
    const url = new URL(req.url || "http://localhost/");
    return { host, pathname: url.pathname };
  } catch {
    return { host: "", pathname: "/" };
  }
}

export const getHome = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { host, pathname } = await hostFromRequest();
    return await withResolvedTenant({ host, pathname }, async (tenantId) => {
      const { getSecuritySettings } = await import("@/lib/security/settings.server");
      const { cachedHome } = await import("./home-cache.server");
      const { homeCacheSec } = await getSecuritySettings();
      const data = await cachedHome(`${tenantId}|${host}`, homeCacheSec, fetchHome);
      if (!data || !data.chrome) return emptyHome();
      return {
        ...data,
        chrome: {
          ...data.chrome,
          tenantId: tenantId || PLATFORM_TENANT_ID,
        },
      };
    });
  } catch (err) {
    console.error("[getHome]", err);
    return emptyHome();
  }
});
