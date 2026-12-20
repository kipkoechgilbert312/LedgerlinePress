import { createServerFn } from "@tanstack/react-start";

export const adminGetLiveRulesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./live-admin-earn.server");
    return m.adminGetLiveRulesFn();
  });

export const adminSetLiveRulesFn = createServerFn({ method: "POST" })
  .validator((d: {
    hostingEnabled?: boolean;
    minFollowers?: number;
    requireVerified?: boolean;
    viewerEarnEnabled?: boolean;
    pointsLike?: number;
    pointsComment?: number;
    pointsShare?: number;
    pointsWatch?: number;
    pointsGiftBonus?: number;
    pointsToCents?: number;
    redeemMinPoints?: number;
    redeemEnabled?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./live-admin-earn.server");
    return m.adminSetLiveRulesFn({ data });
  });

export const adminBanLiveHostFn = createServerFn({ method: "POST" })
  .validator((d: { userId: string; banned: boolean; reason?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./live-admin-earn.server");
    return m.adminBanLiveHostFn({ data });
  });

export const adminListLiveBannedFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./live-admin-earn.server");
    return m.adminListLiveBannedFn();
  });

export const earnViewerLivePointsFn = createServerFn({ method: "POST" })
  .validator((d: {
    postId: string;
    kind: "watch" | "like" | "comment" | "share" | "gift_bonus";
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./live-admin-earn.server");
    return m.earnViewerLivePointsFn({ data });
  });

export const redeemLivePointsFn = createServerFn({ method: "POST" })
  .validator((d: { points?: number } = {}) => d)
  .handler(async ({ data }) => {
    const m = await import("./live-admin-earn.server");
    return m.redeemLivePointsFn({ data });
  });

export const getLivePointsWalletFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./live-admin-earn.server");
    return m.getLivePointsWalletFn();
  });
