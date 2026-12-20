import { createServerFn } from "@tanstack/react-start";
import { authMiddleware, optionalAuthMiddleware } from "@/lib/auth/middleware";

export const listActivitiesFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./open-feed.server");
    return mod.listActivitiesFn();
  });

export const openFeedFn = createServerFn({ method: "GET" })
  .middleware([optionalAuthMiddleware])
  .validator((d: { cursor?: string; limit?: number; tab?: string } = {}) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.openFeedFn({ data, context });
  });

export const peopleYouMayKnowFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./open-feed.server");
    return mod.peopleYouMayKnowFn({ context });
  });

export const importContactsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { contacts: { phone: string; name?: string; hash?: string }[]; optInMatch?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.importContactsFn({ data, context });
  });

export const setContactsOptInFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { optIn: boolean }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.setContactsOptInFn({ data, context });
  });

export const createOpenPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    body?: string;
    imageUrl?: string;
    videoUrl?: string;
    locationName?: string;
    locationLat?: number;
    locationLng?: number;
    activity?: string;
    feeling?: string;
    mediaKind?: string;
    goLive?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.createOpenPostFn({ data, context });
  });

export const endLiveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.endLiveFn({ data, context });
  });

export const liveNowFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./open-feed.server");
    return mod.liveNowFn();
  });

export const friendRequestOpenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed.server");
    return mod.friendRequestOpenFn({ data, context });
  });
