import { createServerFn } from "@tanstack/react-start";

export const marketSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.marketSettingsFn();
  });

export const listMarketCategoriesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.listMarketCategoriesFn();
  });

export const listMarketListingsFn = createServerFn({ method: "GET" })
  .validator((d: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
  } = {}) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.listMarketListingsFn({ data } as any);
  });

export const getMarketListingFn = createServerFn({ method: "GET" })
  .validator((d: { idOrSlug: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.getMarketListingFn({ data } as any);
  });

export const submitMarketVerificationFn = createServerFn({ method: "POST" })
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    businessName?: string;
    proofNote?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.submitMarketVerificationFn({ data } as any);
  });

export const updateSellerProfileFn = createServerFn({ method: "POST" })
  .validator((d: {
    shopName?: string;
    shopBio?: string;
    payMethod?: string;
    payPhone?: string;
    payTill?: string;
    payBank?: string;
    payAccount?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.updateSellerProfileFn({ data } as any);
  });

export const listSellerPlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.listSellerPlansFn();
  });

export const subscribeSellerPlanFn = createServerFn({ method: "POST" })
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.subscribeSellerPlanFn({ data } as any);
  });

export const createMarketListingFn = createServerFn({ method: "POST" })
  .validator((d: {
    title: string;
    description: string;
    categoryId?: string;
    condition?: string;
    priceCents: number;
    compareAtCents?: number;
    quantity?: number;
    images?: string[];
    locationName?: string;
    badgeText?: string;
    brandName?: string;
    isPromotion?: boolean;
    payMethod?: string;
    phone?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.createMarketListingFn({ data } as any);
  });

export const buyMarketListingFn = createServerFn({ method: "POST" })
  .validator((d: {
    listingId: string;
    quantity?: number;
    payMethod?: string;
    phone?: string;
    buyerNote?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.buyMarketListingFn({ data } as any);
  });

export const myMarketDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.myMarketDashboardFn();
  });

export const listDealPackagesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.listDealPackagesFn();
  });

export const listMarketDealsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./market.server");
    return mod.listMarketDealsFn();
  });

export const createMarketDealFn = createServerFn({ method: "POST" })
  .validator((d: {
    packageId: string;
    title: string;
    description?: string;
    terms?: string;
    imageUrl?: string;
    originalPriceCents: number;
    dealPriceCents: number;
    couponCode?: string;
    maxRedemptions?: number;
    payMethod?: string;
    phone?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.createMarketDealFn({ data } as any);
  });

export const redeemMarketDealFn = createServerFn({ method: "POST" })
  .validator((d: { dealId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.redeemMarketDealFn({ data } as any);
  });

export const adminReviewMarketVerificationFn = createServerFn({ method: "POST" })
  .validator((d: {
    requestId: string;
    status: "approved" | "rejected";
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.adminReviewMarketVerificationFn({ data } as any);
  });

export const adminSetMarketSettingsFn = createServerFn({ method: "POST" })
  .validator((d: {
    enabled?: boolean;
    requireVerified?: boolean;
    listingFeeMode?: string;
    listingPercentBps?: number;
    saleFeeBps?: number;
    dealsEnabled?: boolean;
    adsEnabled?: boolean;
    pageTitle?: string;
    pageSubtitle?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./market.server");
    return mod.adminSetMarketSettingsFn({ data } as any);
  });
