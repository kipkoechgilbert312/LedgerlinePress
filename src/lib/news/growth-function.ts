import { createServerFn } from "@tanstack/react-start";

const server = () => import("./growth.server");

export const listRolePermissionsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listRolePermissionsFn());

export const setRolePermissionFn = createServerFn({ method: "POST" })
  .validator((d: { roleId: string; permissionKey: string; allowed: boolean }) => d)
  .handler(async ({ data }) => (await server()).setRolePermissionFn({ data }));

export const setUserPermissionOverrideFn = createServerFn({ method: "POST" })
  .validator((d: { targetUserId: string; permissionKey: string; allowed: boolean; note?: string }) => d)
  .handler(async ({ data }) => (await server()).setUserPermissionOverrideFn({ data }));

export const assignStaffRoleFn = createServerFn({ method: "POST" })
  .validator((d: { targetUserId: string; role: string }) => d)
  .handler(async ({ data }) => (await server()).assignStaffRoleFn({ data }));

export const listDashboardFeaturesFn = createServerFn({ method: "GET" })
  .validator((dashboardKey?: string) => dashboardKey || "")
  .handler(async ({ data }) => (await server()).listDashboardFeaturesFn({ data }));

export const setDashboardFeatureFn = createServerFn({ method: "POST" })
  .validator((d: {
    dashboardKey: string;
    featureKey: string;
    enabled: boolean;
    label?: string;
    configJson?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).setDashboardFeatureFn({ data }));

export const recordShareEventFn = createServerFn({ method: "POST" })
  .validator((d: {
    entityType: string;
    entityId?: string;
    channel: string;
    referralCode?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).recordShareEventFn({ data }));

export const myReferralDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).myReferralDashboardFn());

export const trackReferralVisitFn = createServerFn({ method: "POST" })
  .validator((d: { code: string; path?: string; visitorKey?: string }) => d)
  .handler(async ({ data }) => (await server()).trackReferralVisitFn({ data }));

export const attributeReferralFn = createServerFn({ method: "POST" })
  .validator((d: { code: string; convertType: string }) => d)
  .handler(async ({ data }) => (await server()).attributeReferralFn({ data }));

export const listSeoLandingsFn = createServerFn({ method: "GET" })
  .validator((d?: { status?: string; limit?: number }) => d || {})
  .handler(async ({ data }) => (await server()).listSeoLandingsFn({ data }));

export const getSeoLandingFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => (await server()).getSeoLandingFn({ data }));

export const adminUpsertSeoLandingFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    slug: string;
    title: string;
    h1?: string;
    metaDescription?: string;
    bodyMd?: string;
    categorySlug?: string;
    locationSlug?: string;
    locationLabel?: string;
    pageType?: string;
    status?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).adminUpsertSeoLandingFn({ data }));

export const growthAnalyticsFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).growthAnalyticsFn());

export function buildShareUrls(pageUrl: string, text: string) {
  const u = encodeURIComponent(pageUrl);
  const t = encodeURIComponent(text.slice(0, 200));
  return {
    whatsapp: `https://wa.me/?text=${t}%20${u}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
    telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    copy: pageUrl,
  };
}
