import { createServerFn } from "@tanstack/react-start";

export const listProductSourcesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./product-sync.server");
    return mod.listProductSourcesFn();
  });

export const connectProductSourceFn = createServerFn({ method: "POST" })
  .validator((d: {
      name: string;
      sourceType: "shopify" | "woocommerce" | "xml" | "manual" | "csv";
      storeUrl?: string;
      feedUrl?: string;
      /** API key / access token — stored server-side only */
      apiKey?: string;
      apiSecret?: string;
      consumerKey?: string;
      consumerSecret?: string;
      fieldMapJson?: string;
      autoSync?: boolean;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.connectProductSourceFn({ data });
  });

export const disconnectProductSourceFn = createServerFn({ method: "POST" })
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.disconnectProductSourceFn({ data });
  });

export const createManualProductFn = createServerFn({ method: "POST" })
  .validator((d: {
      sourceId?: string;
      name: string;
      description?: string;
      brand?: string;
      category?: string;
      tags?: string;
      priceCents: number;
      compareAtCents?: number;
      currency?: string;
      imageUrl?: string;
      productUrl: string;
      availability?: string;
      sku?: string;
      externalId?: string;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.createManualProductFn({ data });
  });

export const importCsvProductsFn = createServerFn({ method: "POST" })
  .validator((d: {
      sourceId?: string;
      /** CSV text: external_id,name,description,brand,category,tags,price,currency,image_url,product_url,availability,sku */
      csv: string;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.importCsvProductsFn({ data });
  });

export const syncXmlFeedFn = createServerFn({ method: "POST" })
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.syncXmlFeedFn({ data });
  });

export const syncStoreSourceFn = createServerFn({ method: "POST" })
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.syncStoreSourceFn({ data });
  });

export const listProductsFn = createServerFn({ method: "GET" })
  .validator((d: {
      q?: string;
      sourceId?: string;
      category?: string;
      activeOnly?: boolean;
      limit?: number;
      offset?: number;
    } = {}) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.listProductsFn({ data });
  });

export const recommendProductsForArticleFn = createServerFn({ method: "POST" })
  .validator((d: {
      articleId?: string;
      title?: string;
      body?: string;
      category?: string;
      limit?: number;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.recommendProductsForArticleFn({ data });
  });

export const setArticleProductLinkFn = createServerFn({ method: "POST" })
  .validator((d: {
      articleId: string;
      productId: string;
      placement?: string;
      placementKey?: string;
      rank?: number;
      mode?: "manual" | "auto";
      status?: "suggested" | "approved" | "rejected" | "hidden";
      relevanceScore?: number;
      label?: string;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.setArticleProductLinkFn({ data });
  });

export const listArticleProductLinksFn = createServerFn({ method: "GET" })
  .validator((d: { articleId: string; publicOnly?: boolean }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.listArticleProductLinksFn({ data });
  });

export const removeArticleProductLinkFn = createServerFn({ method: "POST" })
  .validator((d: { linkId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.removeArticleProductLinkFn({ data });
  });

export const applyAutoProductRecommendationsFn = createServerFn({ method: "POST" })
  .validator((d: { articleId: string; approve?: boolean }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.applyAutoProductRecommendationsFn({ data });
  });

export const trackProductClickFn = createServerFn({ method: "POST" })
  .validator((d: {
      productId: string;
      articleId?: string;
      linkId?: string;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.trackProductClickFn({ data });
  });

export const trackProductImpressionFn = createServerFn({ method: "POST" })
  .validator((d: { productId: string; articleId?: string; linkId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.trackProductImpressionFn({ data });
  });

export const productAnalyticsFn = createServerFn({ method: "GET" })
  .validator((d: { sourceId?: string; days?: number } = {}) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.productAnalyticsFn({ data });
  });

export const listSyncRunsFn = createServerFn({ method: "GET" })
  .validator((d: { sourceId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.listSyncRunsFn({ data });
  });

export const listProductSyncPlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./product-sync.server");
    return mod.listProductSyncPlansFn();
  });

export const myProductSyncBillingFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./product-sync.server");
    return mod.myProductSyncBillingFn();
  });

export const subscribeProductSyncPlanFn = createServerFn({ method: "POST" })
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.subscribeProductSyncPlanFn({ data });
  });

export const buyProductPlacementFn = createServerFn({ method: "POST" })
  .validator((d: {
      articleId: string;
      productId: string;
      payMethod?: string;
      phone?: string;
      placement?: string;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.buyProductPlacementFn({ data });
  });

export const adminSetProductSyncSettingsFn = createServerFn({ method: "POST" })
  .validator((d: {
      enabled?: boolean;
      billingEnabled?: boolean;
      autoRecommend?: boolean;
      freeProducts?: number;
      freeSources?: number;
      placementFeeCents?: number;
      autoMatchRequiresPlan?: boolean;
      maxCards?: number;
      minScore?: number;
    }) => d,)
  .handler(async ({ data }) => {
    const mod = await import("./product-sync.server");
    return mod.adminSetProductSyncSettingsFn({ data });
  });
