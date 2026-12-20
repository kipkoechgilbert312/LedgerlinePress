import { createServerFn } from "@tanstack/react-start";

export const adminListServiceOffersFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./service-offers.server");
    return m.adminListServiceOffersFn();
  });

export const adminUpsertCatalogPriceFn = createServerFn({ method: "POST" })
  .validator((d: {
    serviceKey: string;
    basePriceCents: number;
    label?: string;
    enabled?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminUpsertCatalogPriceFn({ data });
  });

export const adminSaveDiscountFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminSaveDiscountFn({ data });
  });

export const adminSaveCouponFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminSaveCouponFn({ data });
  });

export const adminSaveTrialFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminSaveTrialFn({ data });
  });

export const adminSaveFreeGrantFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    serviceKey: string;
    userId?: string;
    name?: string;
    startsAt?: string | null;
    endsAt?: string | null;
    active?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminSaveFreeGrantFn({ data });
  });

export const adminDeactivateOfferFn = createServerFn({ method: "POST" })
  .validator((d: {
    kind: "discount" | "coupon" | "trial" | "free";
    id: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./service-offers.server");
    return m.adminDeactivateOfferFn({ data });
  });
