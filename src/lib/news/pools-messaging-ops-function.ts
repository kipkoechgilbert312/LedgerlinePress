import { createServerFn } from "@tanstack/react-start";

export const SITE_DEFAULT_URL = "https://www.ledgerlinepress.com";

export const getSiteAuthGatesFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./pools-messaging-ops.server")).getSiteAuthGatesFn()) as any;

export const adminSetAuthGatesFn = createServerFn({ method: "POST" })
  .validator((data: { registrationEnabled?: boolean; loginEnabled?: boolean; idleLogoutSeconds?: number; idleLogoutEnabled?: boolean; sitePublicUrl?: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).adminSetAuthGatesFn({ data })) as any;

export const listFixturesFn = createServerFn({ method: "GET" })
  .validator((data: { limit?: number } = {}) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).listFixturesFn({ data })) as any;

export const listOpenMarketsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./pools-messaging-ops.server")).listOpenMarketsFn()) as any;

export const adminSaveFixtureFn = createServerFn({ method: "POST" })
  .validator((data: { id?: string; homeTeam: string; awayTeam: string; league?: string; kickoffAt?: string; status?: string; homeScore?: number; awayScore?: number; published?: boolean }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).adminSaveFixtureFn({ data })) as any;

export const adminCreateMarketFn = createServerFn({ method: "POST" })
  .validator((data: { fixtureId: string; marketType: string; title: string; options: { key: string; label: string }[]; stakeCents: number; payoutCents: number }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).adminCreateMarketFn({ data })) as any;

export const placePredictionBetFn = createServerFn({ method: "POST" })
  .validator((data: { marketId: string; optionKey: string; paymentMethod?: string; paymentRef?: string; markPaid?: boolean }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).placePredictionBetFn({ data })) as any;

export const settleMarketFn = createServerFn({ method: "POST" })
  .validator((data: { marketId: string; winningOptionKey: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).settleMarketFn({ data })) as any;

export const syncFixturesFromApiFn = createServerFn({ method: "POST" })
  .handler(async () => (await import("./pools-messaging-ops.server")).syncFixturesFromApiFn()) as any;

export const listSavingsProductsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./pools-messaging-ops.server")).listSavingsProductsFn()) as any;

export const buySharesFn = createServerFn({ method: "POST" })
  .validator((data: { productId: string; shares: number; markPaid?: boolean }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).buySharesFn({ data })) as any;

export const adminSaveSavingsProductFn = createServerFn({ method: "POST" })
  .validator((data: { id?: string; name: string; slug?: string; description?: string; productType?: string; minCents?: number; sharePriceCents?: number; managerUserId?: string; enabled?: boolean; termsMd?: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).adminSaveSavingsProductFn({ data })) as any;

export const listMyThreadsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./pools-messaging-ops.server")).listMyThreadsFn()) as any;

export const sendMessageFn = createServerFn({ method: "POST" })
  .validator((data: { threadId?: string; toUserId?: string; body: string; subject?: string; channel?: string; phoneDest?: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).sendMessageFn({ data })) as any;

export const logSiteErrorFn = createServerFn({ method: "POST" })
  .validator((data: { level?: string; source?: string; message: string; stack?: string; path?: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).logSiteErrorFn({ data })) as any;

export const adminListSiteErrorsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./pools-messaging-ops.server")).adminListSiteErrorsFn()) as any;

export const adminResolveSiteErrorFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => (await import("./pools-messaging-ops.server")).adminResolveSiteErrorFn({ data })) as any;
