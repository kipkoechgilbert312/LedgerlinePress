/**
 * Client-callable tenant APIs.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { PLATFORM_TENANT_ID } from "./types";

const server = () => import("./context.server");

export const resolveCurrentTenantFn = createServerFn({ method: "GET" })
  .validator((d?: { host?: string; pathname?: string; tenantId?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await server();
    const host =
      data?.host ||
      (typeof process !== "undefined" ? process.env.VITE_SITE_HOST || "" : "");
    const resolved = await mod.resolveTenantFromRequest({
      host: host || data?.host,
      pathname: data?.pathname || "/",
      headerTenantId: data?.tenantId,
    });
    return {
      tenantId: resolved.tenantId || PLATFORM_TENANT_ID,
      slug: resolved.slug,
      source: resolved.source,
      tenant: resolved.tenant,
    };
  });

export const listTenantsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    const uid = (context as any)?.userId || (context as any)?.user?.id;
    if (!(await mod.isPlatformSuperAdmin(uid))) {
      throw new Error("Platform admin only");
    }
    const tenants = await mod.listTenantsForAdmin();
    return { tenants };
  });

export const createTenantAdminFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    name: string;
    slug: string;
    subdomain?: string;
    contactEmail?: string;
    plan?: string;
  }) => d)
  .handler(async ({ context, data }) => {
    const mod = await server();
    const uid = (context as any)?.userId || (context as any)?.user?.id;
    if (!(await mod.isPlatformSuperAdmin(uid))) {
      throw new Error("Platform admin only");
    }
    const tenant = await mod.createTenant({
      name: data.name,
      slug: data.slug,
      subdomain: data.subdomain,
      contactEmail: data.contactEmail,
      plan: data.plan,
      ownerUserId: uid,
    });
    return { tenant };
  });

export const getTenantPublicFn = createServerFn({ method: "GET" })
  .validator((d: { slug?: string; id?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    if (data.id) {
      const t = await mod.getTenantById(data.id);
      return { tenant: t };
    }
    if (data.slug) {
      const t = await mod.getTenantBySlug(data.slug);
      return { tenant: t };
    }
    const t = await mod.getTenantById(PLATFORM_TENANT_ID);
    return { tenant: t };
  });
