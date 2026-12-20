import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listFeaturedEmployersFn = createServerFn({ method: "GET" })
  .validator((d: { limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.listFeaturedEmployersFn({ data });
  });

export const listBrandingPacksFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./employer-branding.server");
    return m.listBrandingPacksFn();
  });

export const myEmployerBrandingFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const m = await import("./employer-branding.server");
    return m.myEmployerBrandingFn({ context });
  });

export const updateCompanyBrandingFn = createServerFn({ method: "POST" })
  .validator((d: {
    companyId: string;
    logoUrl?: string;
    bannerUrl?: string;
    brandColor?: string;
    tagline?: string;
    aboutShort?: string;
    websiteUrl?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.updateCompanyBrandingFn({ data });
  });

export const purchaseBrandingPackFn = createServerFn({ method: "POST" })
  .validator((d: {
    packId: string;
    companyId?: string;
    payMethod?: "wallet" | "mpesa" | "pending" | "mark_paid" | "paypal" | "other";
    phone?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.purchaseBrandingPackFn({ data });
  });

export const confirmBrandingPaymentFn = createServerFn({ method: "POST" })
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.confirmBrandingPaymentFn({ data });
  });

export const adminMarkBrandingPaidFn = createServerFn({ method: "POST" })
  .validator((d: { orderId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.adminMarkBrandingPaidFn({ data });
  });

export const adminSetBrandingEnabledFn = createServerFn({ method: "POST" })
  .validator((d: { enabled: boolean }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.adminSetBrandingEnabledFn({ data });
  });

export const adminUpsertBrandingPackFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    name: string;
    description?: string;
    priceCents: number;
    durationDays: number;
    featuredBadge?: boolean;
    homepageSpotlight?: boolean;
    jobsBoardBanner?: boolean;
    logoOnListings?: boolean;
    priorityBoost?: number;
    maxFeaturedJobs?: number;
    customColor?: boolean;
    analytics?: boolean;
    active?: boolean;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./employer-branding.server");
    return m.adminUpsertBrandingPackFn({ data });
  });
