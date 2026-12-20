import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getCrossRecommendationsFn = createServerFn({ method: "GET" })
  .validator(
    (d: {
      kind?: string;
      category?: string;
      tags?: string[];
      title?: string;
      keywords?: string;
      placement?: string;
      limit?: number;
      excludeIds?: string[];
    }) => d,
  )
  .handler(async ({ data }) => {
    const { getCrossRecommendations } = await import("./discovery.server");
    return getCrossRecommendations(data || {});
  });

export const getDiscoverFeedFn = createServerFn({ method: "GET" })
  .validator((d: { sort?: string; cursor?: string; limit?: number; category?: string }) => d)
  .handler(async ({ data }) => {
    const { getDiscoverFeed } = await import("./discovery.server");
    return getDiscoverFeed(data || {});
  });

export const trackDiscoveryEventFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      contentKey: string;
      placement: string;
      eventType: "impression" | "click";
      viewerKey?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const { trackDiscoveryEvent } = await import("./discovery.server");
    return trackDiscoveryEvent(data);
  });

export const getDiscoverySettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getDiscoverySettings } = await import("./discovery.server");
  return getDiscoverySettings();
});

export const adminSaveDiscoverySettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    const { adminSaveDiscoverySettings } = await import("./discovery.server");
    return adminSaveDiscoverySettings(data, context);
  });

export const getDiscoveryAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getDiscoveryAnalytics } = await import("./discovery.server");
    return getDiscoveryAnalytics(context);
  });
