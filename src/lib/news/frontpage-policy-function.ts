import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./frontpage-policy.server");

export const getHomeRotationSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).getHomeRotationSettings(),
);

export const getAdminLaneWeightsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).getAdminLaneWeights(),
);

export const listHomeServiceRailFn = createServerFn({ method: "GET" }).handler(async () =>
  (await server()).listHomeServiceRail(),
);

export const resolvePageAdFn = createServerFn({ method: "GET" })
  .validator((d: { pageKey?: string; placement?: string }) => d || {})
  .handler(async ({ data }) => {
    const key = data.pageKey || data.placement || "home";
    const enabled = await (await server()).resolvePageAdsEnabled(key);
    return { enabled, pageKey: key };
  });

export const adminListPageAdPoliciesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => (await server()).adminListPageAdPolicies());

export const adminSetPageAdPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { pageKey: string; adsEnabled: boolean; label?: string }) => d)
  .handler(async ({ data }) =>
    (await server()).adminSetPageAdPolicy(data.pageKey, data.adsEnabled, data.label),
  );

export const adminSetLaneWeightFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { lane: string; weight: number; active?: boolean }) => d)
  .handler(async ({ data }) =>
    (await server()).adminSetLaneWeight(data.lane, data.weight, data.active !== false),
  );

export const adminSaveRotationSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, unknown>) => d)
  .handler(async ({ data }) => (await server()).adminSaveRotationSettings(data as any));
