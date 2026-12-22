import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listFeaturedEmployersFn = createServerFn({ method: "GET" })
  .validator((d: { limit?: number } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.listFeaturedEmployersFn({ data, context });
  });

export const listBrandingPacksFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./employer-branding.server");
    return m.listBrandingPacksFn({ context });
  });

export const myEmployerBrandingFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const m = await import("./employer-branding.server");
    return m.myEmployerBrandingFn({ context });
  });

export const updateCompanyBrandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    companyId: string;
    logoUrl?: string;
    bannerUrl?: string;
    brandColor?: string;
    tagline?: string;
    aboutShort?: string;
    websiteUrl?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.updateCompanyBrandingFn({ data, context });
  });

export const purchaseBrandingPackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    packId: string;
    companyId?: string;
    payMethod?: "wallet" | "mpesa" | "pending" | "mark_paid" | "paypal" | "other";
    phone?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.purchaseBrandingPackFn({ data, context });
  });

export const confirmBrandingPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.confirmBrandingPaymentFn({ data, context });
  });

export const adminMarkBrandingPaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.adminMarkBrandingPaidFn({ data, context });
  });

export const adminSetBrandingEnabledFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { enabled: boolean }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.adminSetBrandingEnabledFn({ data, context });
  });

export const adminUpsertBrandingPackFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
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
  .handler(async ({ data, context }: any) => {
    const m = await import("./employer-branding.server");
    return m.adminUpsertBrandingPackFn({ data, context });
  });
