import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./open-feed-social.server");

export const editOpenPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string; imageUrl?: string }) => d)
  .handler(async ({ data, context }) => (await server()).editOpenPostFn({ data, context }));

export const deleteOpenPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => (await server()).deleteOpenPostFn({ data, context }));

export const deleteOpenFeedStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { statusId: string }) => d)
  .handler(async ({ data, context }) => (await server()).deleteOpenFeedStatusFn({ data, context }));

export const updateOpenFeedProfileMediaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { avatarUrl?: string; coverUrl?: string; bio?: string }) => d)
  .handler(async ({ data, context }) => (await server()).updateOpenFeedProfileMediaFn({ data, context }));

export const toggleFollowOpenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => (await server()).toggleFollowOpenFn({ data, context }));

export const openFeedCreatorDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).openFeedCreatorDashboardFn({ context }));
