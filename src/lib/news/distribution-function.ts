import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getDistributionSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("./distribution.server")).getDistributionSettings(),
);

export const adminSaveDistributionSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) =>
    (await import("./distribution.server")).adminSaveDistributionSettings(data, context),
  );

export const resolvePlacementFeedFn = createServerFn({ method: "GET" })
  .validator((d: { placement: string; limit?: number }) => d)
  .handler(async ({ data }) =>
    (await import("./distribution.server")).resolvePlacementFeed(data.placement, data.limit),
  );

export const trackDistributionEventFn = createServerFn({ method: "POST" })
  .validator((d: { adId?: string; itemId?: string; placement: string; eventType: "impression" | "click"; viewerKey?: string }) => d)
  .handler(async ({ data }) => (await import("./distribution.server")).trackDistributionEvent(data));

export const adminUpsertDistributionAdFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) =>
    (await import("./distribution.server")).adminUpsertDistributionAd(data, context),
  );

export const adminListDistributionAdsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./distribution.server")).adminListDistributionAds(context),
  );

export const listDistributionPlacementsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("./distribution.server")).listPlacements(),
);

export const registerDistributionItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) =>
    (await import("./distribution.server")).registerDistributionItem(data as any),
  );
