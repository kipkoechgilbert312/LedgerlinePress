import { createServerFn } from "@tanstack/react-start";

export const listSpaceCategoriesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./spaces.server");
    return mod.listSpaceCategories();
  });

export const listSpacePlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./spaces.server");
    return mod.listSpacePlans();
  });

export const searchServicesFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; category?: string; city?: string; page?: number; limit?: number; sort?: string; source?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.searchServices(data);
  });

export const getServiceBySlugFn = createServerFn({ method: "GET" })
  .validator((d: { spaceSlug: string; serviceSlug: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.getServiceBySlugFn({ data } as any);
  });

export const getSpacePublicFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.getSpacePublicFn({ data } as any);
  });

export const featuredServicesFn = createServerFn({ method: "GET" })
  .validator((limit?: number) => limit ?? 8)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.featuredServices(data);
  });

export const mySpaceFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./spaces.server");
    return mod.mySpaceFn();
  });

export const updateMySpaceFn = createServerFn({ method: "POST" })
  .validator((d: { displayName?: string; tagline?: string; aboutMd?: string; city?: string; phone?: string; email?: string; website?: string; social?: Record<string, string>; logoUrl?: string; coverUrl?: string; categoryId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.updateMySpaceFn({ data } as any);
  });

export const acceptSpaceTermsFn = createServerFn({ method: "POST" })
  .handler(async () => {
    const mod = await import("./spaces.server");
    return mod.acceptSpaceTermsFn();
  });

export const saveServiceFn = createServerFn({ method: "POST" })
  .validator((d: { id?: string; title: string; summary?: string; bodyMd?: string; categoryId?: string; priceCents?: number; priceLabel?: string; location?: string; availability?: string; tags?: string; externalLinks?: { label: string; url: string }[]; coverUrl?: string; status?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.saveServiceFn({ data } as any);
  });

export const deleteServiceFn = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.deleteServiceFn({ data } as any);
  });

export const recordServiceClickFn = createServerFn({ method: "POST" })
  .validator((d: { serviceId: string; type?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.recordServiceClickFn({ data } as any);
  });

export const intentSearchServicesFn = createServerFn({ method: "GET" })
  .validator((d: { query: string; page?: number; limit?: number; userCity?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.intentSearchServicesFn({ data } as any);
  });

export const submitSpaceRequestPaidFn = createServerFn({ method: "POST" })
  .validator((d: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    businessName: string;
    serviceDescription: string;
    categoryId: string;
    planKey: string;
    desiredFeatures?: string;
    budgetNote?: string;
    paymentMethod: string;
    mpesaPhone?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./spaces.server");
    return mod.submitSpaceRequestPaid(data);
  });
