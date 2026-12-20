import { createServerFn } from "@tanstack/react-start";

const server = () => import("./seo-revenue-suite.server");

export const getProgrammaticPageFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) =>
    (await server()).getProgrammaticPageFn({ data })
  );

export const saveBingSeoSettingsFn = createServerFn({ method: "POST" })
  .validator((d: { apiKey?: string; siteUrl?: string; clear?: boolean }) => d)
  .handler(async ({ data }) => (await server()).saveBingSeoSettingsFn({ data }));

export const syncBingWebmasterFn = createServerFn({ method: "POST" })
  .handler(async () => (await server()).syncBingWebmasterFn());

export const recordGscDailyHistoryFn = createServerFn({ method: "POST" })
  .handler(async () => (await server()).recordGscDailyHistoryFn());

export const listGscDailyHistoryFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listGscDailyHistoryFn());

export const runScheduledSeoCrawlFn = createServerFn({ method: "POST" })
  .handler(async () => (await server()).runScheduledSeoCrawlFn());

export const listSeoFixQueueFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listSeoFixQueueFn());

export const updateSeoFixItemFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data }) => (await server()).updateSeoFixItemFn({ data }));

export const saveProgrammaticTemplateFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    name: string;
    pathPattern: string;
    titleTemplate: string;
    h1Template: string;
    bodyTemplate: string;
  }) => d)
  .handler(async ({ data }) => (await server()).saveProgrammaticTemplateFn({ data }));

export const generateProgrammaticPagesFn = createServerFn({ method: "POST" })
  .validator((d: { templateId: string; counties: string[]; topics: string[] }) => d)
  .handler(async ({ data }) => (await server()).generateProgrammaticPagesFn({ data }));

export const sendSeoDigestFn = createServerFn({ method: "POST" })
  .handler(async () => (await server()).sendSeoDigestFn());

export const saveDigestSettingsFn = createServerFn({ method: "POST" })
  .validator((d: { enabled: boolean; frequency?: string; subjectTemplate?: string }) => d)
  .handler(async ({ data }) => (await server()).saveDigestSettingsFn({ data }));

export const recordCwvSampleFn = createServerFn({ method: "POST" })
  .validator((d: { url: string; strategy?: "mobile" | "desktop" }) => d)
  .handler(async ({ data }) => (await server()).recordCwvSampleFn({ data }));

export const listCwvHistoryFn = createServerFn({ method: "GET" })
  .validator((d?: { url?: string }) => d || {})
  .handler(async ({ data }) => (await server()).listCwvHistoryFn({ data }));

export const listDiscoverDeskFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listDiscoverDeskFn());

export const seoRevenueSuiteOverviewFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).seoRevenueSuiteOverviewFn());

export const listLocalSeoPacksFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listLocalSeoPacksFn());

export const orderLocalSeoPackFn = createServerFn({ method: "POST" })
  .validator((d: {
    packId: string;
    businessName: string;
    contactEmail: string;
    contactPhone?: string;
    city?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).orderLocalSeoPackFn({ data }));

export const listSeoServicePackagesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listSeoServicePackagesFn());

export const orderSeoServicePackageFn = createServerFn({ method: "POST" })
  .validator((d: {
    packageId: string;
    clientName: string;
    clientEmail: string;
    websiteUrl?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).orderSeoServicePackageFn({ data }));

export const listPrPackagesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listPrPackagesFn());

export const orderPrPackageFn = createServerFn({ method: "POST" })
  .validator((d: {
    packageId: string;
    brandName: string;
    contactEmail: string;
    targetUrl?: string;
    brief?: string;
  }) => d)
  .handler(async ({ data }) => (await server()).orderPrPackageFn({ data }));


export const subscribeSeoEmailFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; sourcePage?: string; topics?: string }) => d)
  .handler(async ({ data }) => (await server()).subscribeSeoEmailFn({ data }));

export const trendingSearchQueriesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).trendingSearchQueriesFn());

export const saveCrawlScheduleFn = createServerFn({ method: "POST" })
  .validator((d: { enabled: boolean; alertEmail?: string; maxPages?: number }) => d)
  .handler(async ({ data }) => (await server()).saveCrawlScheduleFn({ data }));

export const listAffiliateOffersFn = createServerFn({ method: "GET" })
  .validator((d?: { category?: string }) => d || {})
  .handler(async ({ data }) => (await server()).listAffiliateOffersFn({ data }));

export const saveAffiliateOfferFn = createServerFn({ method: "POST" })
  .validator((d: { id?: string; name: string; category?: string; url: string; merchant?: string; disclosure?: string; priceLabel?: string }) => d)
  .handler(async ({ data }) => (await server()).saveAffiliateOfferFn({ data }));

export const trackAffiliateClickFn = createServerFn({ method: "POST" })
  .validator((d: { offerId: string; pagePath?: string }) => d)
  .handler(async ({ data }) => (await server()).trackAffiliateClickFn({ data }));

export const listPaaForArticleFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => (await server()).listPaaForArticleFn({ data }));

export const savePaaBlockFn = createServerFn({ method: "POST" })
  .validator((d: { id?: string; slug: string; question: string; answerHtml: string; approved?: boolean }) => d)
  .handler(async ({ data }) => (await server()).savePaaBlockFn({ data }));

export const hreflangForPathFn = createServerFn({ method: "GET" })
  .validator((d: { path: string }) => d)
  .handler(async ({ data }) => (await server()).hreflangForPathFn({ data }));

export const saveHreflangFn = createServerFn({ method: "POST" })
  .validator((d: { canonicalPath: string; langCode: string; localizedPath: string }) => d)
  .handler(async ({ data }) => (await server()).saveHreflangFn({ data }));

export const generateInternalLinkSuggestionsFn = createServerFn({ method: "POST" })
  .validator((d: { sourceSlug: string }) => d)
  .handler(async ({ data }) => (await server()).generateInternalLinkSuggestionsFn({ data }));

export const listInternalLinkSuggestionsFn = createServerFn({ method: "GET" })
  .validator((d: { sourceSlug: string }) => d)
  .handler(async ({ data }) => (await server()).listInternalLinkSuggestionsFn({ data }));

export const recordDiscoverStatFn = createServerFn({ method: "POST" })
  .validator((d: { slug: string; clicks?: number; impressions?: number; date?: string }) => d)
  .handler(async ({ data }) => (await server()).recordDiscoverStatFn({ data }));

export const listLocalesFn = createServerFn({ method: "GET" })
  .handler(async () => (await server()).listLocalesFn());
