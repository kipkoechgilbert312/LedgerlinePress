import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const adminGetLiveRulesFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.adminGetLiveRulesFn({ context });
  });

export const adminSetLiveRulesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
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
  .handler(async ({ data, context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.adminSetLiveRulesFn({ data, context });
  });

export const adminBanLiveHostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; banned: boolean; reason?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.adminBanLiveHostFn({ data, context });
  });

export const adminListLiveBannedFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.adminListLiveBannedFn({ context });
  });

export const earnViewerLivePointsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    postId: string;
    kind: "watch" | "like" | "comment" | "share" | "gift_bonus";
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.earnViewerLivePointsFn({ data, context });
  });

export const redeemLivePointsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { points?: number } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.redeemLivePointsFn({ data, context });
  });

export const getLivePointsWalletFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./live-admin-earn.server");
    return m.getLivePointsWalletFn({ context });
  });
