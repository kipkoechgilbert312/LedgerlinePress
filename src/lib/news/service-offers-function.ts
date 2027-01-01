import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const adminListServiceOffersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminListServiceOffersFn({ context });
  });

export const adminUpsertCatalogPriceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    serviceKey: string;
    basePriceCents: number;
    label?: string;
    enabled?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminUpsertCatalogPriceFn({ data, context });
  });

export const adminSaveDiscountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    serviceKey: string;
    name?: string;
    discountType: "percent" | "fixed" | "free";
    discountValue: number;
    startsAt?: string | null;
    endsAt?: string | null;
    active?: boolean;
    stackWithCoupon?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminSaveDiscountFn({ data, context });
  });

export const adminSaveCouponFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    code: string;
    serviceKey?: string;
    name?: string;
    discountType: "percent" | "fixed" | "free";
    discountValue: number;
    maxUses?: number;
    perUserLimit?: number;
    startsAt?: string | null;
    endsAt?: string | null;
    active?: boolean;
    minOrderCents?: number;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminSaveCouponFn({ data, context });
  });

export const adminSaveTrialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    serviceKey: string;
    name?: string;
    trialDays: number;
    startsAt?: string | null;
    endsAt?: string | null;
    active?: boolean;
    maxStarts?: number;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminSaveTrialFn({ data, context });
  });

export const adminSaveFreeGrantFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    serviceKey: string;
    userId?: string;
    name?: string;
    startsAt?: string | null;
    endsAt?: string | null;
    active?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminSaveFreeGrantFn({ data, context });
  });

export const adminDeactivateOfferFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    kind: "discount" | "coupon" | "trial" | "free";
    id: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./service-offers.server");
    return m.adminDeactivateOfferFn({ data, context });
  });
