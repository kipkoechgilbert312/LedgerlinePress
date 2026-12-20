import { createServerFn } from "@tanstack/react-start";

export const getHouseAdsForPlacementFn = createServerFn({ method: "GET" })
  .validator((d: { placement: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.getHouseAdsForPlacementFn({ data } as any);
  });

export const recordHouseAdClickFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.recordHouseAdClickFn({ data } as any);
  });

export const recordHouseAdImpressionFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.recordHouseAdImpressionFn({ data } as any);
  });

export const adminSaveHouseAdFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl: string;
    linkExternal?: boolean;
    blink?: boolean;
    ctaLabel?: string;
    advertiserName?: string;
    status?: string;
    isPremium?: boolean;
    isFree?: boolean;
    priceCents?: number;
    placements?: string[];
    startAt?: string;
    endAt?: string;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.adminSaveHouseAdFn({ data } as any);
  });

export const adminListHouseAdsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./house-ads-stk.server");
    return mod.adminListHouseAdsFn();
  });

export const listAdPackagesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./house-ads-stk.server");
    return mod.listAdPackagesFn();
  });

export const submitHouseAdFn = createServerFn({ method: "POST" })
  .validator((d: {
    title: string;
    body?: string;
    imageUrl?: string;
    linkUrl: string;
    blink?: boolean;
    packageId?: string;
    advertiserName?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.submitHouseAdFn({ data } as any);
  });

export const getStkEnabledFeaturesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./house-ads-stk.server");
    return mod.getStkEnabledFeaturesFn();
  });

export const adminSetStkFeatureFn = createServerFn({ method: "POST" })
  .validator((d: {
    featureKey: string;
    enabled: boolean;
    minCents?: number;
    label?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.adminSetStkFeatureFn({ data } as any);
  });

export const promptMpesaStkFn = createServerFn({ method: "POST" })
  .validator((d: {
    featureKey: string;
    amountCents: number;
    phone: string;
    refId?: string;
    description?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.promptMpesaStkFn({ data } as any);
  });

export const confirmStkPaidFn = createServerFn({ method: "POST" })
  .validator((d: { intentId?: string; checkoutRequestId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./house-ads-stk.server");
    return mod.confirmStkPaidFn({ data } as any);
  });
