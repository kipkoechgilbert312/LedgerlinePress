import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listPremiumNewsletterPlansFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./newsletter-tiers.server");
    return m.listPremiumNewsletterPlans();
  });

export const subscribeNewsletterTierFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { planId: string; payMethod?: string; phone?: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./newsletter-tiers.server");
    return m.subscribeNewsletterTierFn({ data, context });
  });

export const confirmNewsletterSubFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { subscriptionId: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./newsletter-tiers.server");
    return m.confirmNewsletterSubFn({ data, context });
  });

export const myNewsletterSubsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const m = await import("./newsletter-tiers.server");
    return m.myNewsletterSubsFn({ context });
  });

export const listNewsletterIssuesFn = createServerFn({ method: "GET" })
  .validator((d: { tier?: string; limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const m = await import("./newsletter-tiers.server");
    return m.listNewsletterIssuesFn({ data });
  });

export const getNewsletterIssueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { slug: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./newsletter-tiers.server");
    return m.getNewsletterIssueFn({ data, context });
  });

export const adminPublishNewsletterIssueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    title: string;
    bodyMd: string;
    tier?: string;
    isPremium?: boolean;
    slug?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./newsletter-tiers.server");
    return m.adminPublishNewsletterIssueFn({ data, context });
  });
