import { createServerFn } from "@tanstack/react-start";

export const setLiveCommentsEnabledFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; enabled: boolean }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.setLiveCommentsEnabledFn({ data });
  });

export const muteLiveViewerFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; targetUserId: string; minutes?: number; reason?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.muteLiveViewerFn({ data });
  });

export const unmuteLiveViewerFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; targetUserId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.unmuteLiveViewerFn({ data });
  });

export const blockLiveViewerFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; targetUserId: string; reason?: string; permanent?: boolean }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.blockLiveViewerFn({ data });
  });

export const unblockLiveViewerFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; targetUserId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.unblockLiveViewerFn({ data });
  });

export const hideLiveCommentFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; commentId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.hideLiveCommentFn({ data });
  });

export const listLiveModerationFn = createServerFn({ method: "GET" })
  .validator((data: { postId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.listLiveModerationFn({ data });
  });

export const getMyLivePointsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./live-tiktok.server");
    return mod.getMyLivePointsFn();
  });

export const listLiveGiftsCatalogFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./live-tiktok.server");
    return mod.listLiveGiftsCatalogFn();
  });

export const sendLiveGiftFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; giftId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.sendLiveGiftFn({ data });
  });

export const recentLiveGiftsFn = createServerFn({ method: "GET" })
  .validator((data: { postId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.recentLiveGiftsFn({ data });
  });

export const startLiveMatchFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; seconds?: number; teamA?: string; teamB?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.startLiveMatchFn({ data });
  });

export const joinLiveMatchFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string; team: "a" | "b" }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.joinLiveMatchFn({ data });
  });

export const endLiveMatchFn = createServerFn({ method: "POST" })
  .validator((data: { postId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.endLiveMatchFn({ data });
  });

export const getLiveMatchFn = createServerFn({ method: "GET" })
  .validator((data: { postId: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./live-tiktok.server");
    return mod.getLiveMatchFn({ data });
  });
