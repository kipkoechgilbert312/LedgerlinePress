import { createServerFn } from "@tanstack/react-start";

export const getFeatureRegistryFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.getFeatureRegistryFn();
  });

export const getNavLinksFn = createServerFn({ method: "GET" })
  .validator((d: { location?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getNavLinksFn({ data });
  });

export const getFeatureTermsFn = createServerFn({ method: "GET" })
  .validator((d: { key: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getFeatureTerms(data);
  });

export const getAllFeatureTermsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.getAllFeatureTerms();
  });

export const getFeaturePaymentMethodsFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getFeaturePaymentMethodsFn({ data });
  });

export const getHomepageWidgetsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.getHomepageWidgetsFn();
  });

export const getArticleRecommendationsFn = createServerFn({ method: "GET" })
  .validator((d: { tags?: string; category?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getArticleRecommendationsFn({ data });
  });

export const listClassifiedsFn = createServerFn({ method: "GET" })
  .validator((d: { category?: string; q?: string; page?: number }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.listClassifiedsFn({ data });
  });

export const getClassifiedFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getClassifiedFn({ data });
  });

export const createClassifiedFn = createServerFn({ method: "POST" })
  .validator((d: {
    title: string;
    bodyMd?: string;
    categoryId?: string;
    priceCents?: number;
    city?: string;
    phone?: string;
    imageUrls?: string[];
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.createClassifiedFn({ data });
  });

export const listCoursesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.listCoursesFn();
  });

export const getCourseFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.getCourseFn({ data });
  });

export const listDirectoryFn = createServerFn({ method: "GET" })
  .validator((d: { category?: string; q?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.listDirectoryFn({ data });
  });

export const submitDirectoryFn = createServerFn({ method: "POST" })
  .validator((d: {
    name: string;
    category?: string;
    summary?: string;
    phone?: string;
    email?: string;
    city?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.submitDirectoryFn({ data });
  });

export const listNewsletterPlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.listNewsletterPlansFn();
  });

export const listLeadFormsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.listLeadFormsFn();
  });

export const submitLeadFn = createServerFn({ method: "POST" })
  .validator((d: { formId: string; data: Record<string, string> }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.submitLeadFn({ data });
  });

export const submitSpaceRequestFn = createServerFn({ method: "POST" })
  .validator((d: {
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    businessName?: string;
    serviceDescription: string;
    desiredFeatures?: string;
    budgetNote?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.submitSpaceRequestFn({ data });
  });

export const getAuthorVerifyBoostSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.getAuthorVerifyBoostSettingsFn();
  });

export const requestAuthorVerifyBoostFn = createServerFn({ method: "POST" })
  .validator((d: { paymentMethod?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.requestAuthorVerifyBoostFn({ data });
  });

export const tagUsersInPostFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; handles: string[] }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.tagUsersInPostFn({ data });
  });

export const adminListFeaturesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.adminListFeaturesFn();
  });

export const adminSaveFeatureFn = createServerFn({ method: "POST" })
  .validator((d: {
    key: string;
    enabled?: boolean;
    premium?: boolean;
    navShow?: boolean;
    footerShow?: boolean;
    homepageShow?: boolean;
    sortOrder?: number;
    paymentRequired?: boolean;
    priceCents?: number;
    priceLabel?: string;
    label?: string;
    description?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminSaveFeatureFn({ data });
  });

export const adminSaveNavLinkFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    label: string;
    href: string;
    location: string;
    featureKey?: string;
    enabled?: boolean;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminSaveNavLinkFn({ data });
  });

export const adminSaveFeatureTermsFn = createServerFn({ method: "POST" })
  .validator((d: { featureKey: string; title: string; summary?: string; bodyMd: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminSaveFeatureTermsFn({ data });
  });

export const adminSetFeaturePaymentFn = createServerFn({ method: "POST" })
  .validator((d: { featureKey: string; methodCode: string; enabled: boolean }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminSetFeaturePaymentFn({ data });
  });

export const adminListSpaceRequestsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./revenue-features.server");
    return mod.adminListSpaceRequestsFn();
  });

export const adminUpdateSpaceRequestFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: string; adminNote?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminUpdateSpaceRequestFn({ data });
  });

export const adminModerateClassifiedFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminModerateClassifiedFn({ data });
  });

export const adminSaveCourseFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    title: string;
    summary?: string;
    bodyMd?: string;
    coverUrl?: string;
    priceCents?: number;
    category?: string;
    published?: boolean;
    featured?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./revenue-features.server");
    return mod.adminSaveCourseFn({ data });
  });
