import { createServerFn } from "@tanstack/react-start";

export const getSeoIntelligenceSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./seo-intelligence.server")).getSeoIntelligenceSettingsFn()) as any;

export const saveSeoIntelligenceSettingsFn = createServerFn({ method: "POST" })
  .validator((data: {
    gscServiceAccountJson?: string;
    gscSiteUrl?: string;
    psiApiKey?: string;
    siteOrigin?: string;
    clearGsc?: boolean;
    clearPsi?: boolean;
  }) => data)
  .handler(async ({ data }) => (await import("./seo-intelligence.server")).saveSeoIntelligenceSettingsFn({ data })) as any;

export const syncGscFn = createServerFn({ method: "POST" })
  .handler(async () => (await import("./seo-intelligence.server")).syncGscFn()) as any;

export const runPageSpeedFn = createServerFn({ method: "POST" })
  .validator((data: { url: string; strategy?: "mobile" | "desktop" }) => data)
  .handler(async ({ data }) => (await import("./seo-intelligence.server")).runPageSpeedFn({ data })) as any;

export const runInternalSeoAuditFn = createServerFn({ method: "POST" })
  .handler(async () => (await import("./seo-intelligence.server")).runInternalSeoAuditFn()) as any;

export const listSeoDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./seo-intelligence.server")).listSeoDashboardFn()) as any;

export const generateSeoRecommendationsFn = createServerFn({ method: "POST" })
  .handler(async () => (await import("./seo-intelligence.server")).generateSeoRecommendationsFn()) as any;
