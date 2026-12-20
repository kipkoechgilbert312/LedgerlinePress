import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const replyOpenFeedCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.replyOpenFeedCommentFn({ data, context } as any);
  });

export const listOpenFeedCommentsFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.listOpenFeedCommentsFn({ data } as any);
  });

export const reactOpenFeedEmojiFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    targetType: "post" | "comment";
    targetId: string;
    emoji: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.reactOpenFeedEmojiFn({ data, context } as any);
  });

export const tagFriendsOnPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; userIds: string[] }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.tagFriendsOnPostFn({ data, context } as any);
  });

export const friendRequestWithNotifyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.friendRequestWithNotifyFn({ data, context } as any);
  });

export const listMyNotificationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.listMyNotificationsFn({ context } as any);
  });

export const markNotificationReadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./open-feed-engage.server");
    return mod.markNotificationReadFn({ data, context } as any);
  });
