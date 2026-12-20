import { createServerFn } from "@tanstack/react-start";

export const listOpenFeedStatusesFn = createServerFn({ method: "GET" })
  .validator((d?: { limit?: number; userId?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.listOpenFeedStatusesFn({ data } as any);
  });

export const createOpenFeedStatusFn = createServerFn({ method: "POST" })
  .validator((d: { body: string; mediaUrl?: string; mediaType?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.createOpenFeedStatusFn({ data } as any);
  });

export const reactOpenFeedStatusFn = createServerFn({ method: "POST" })
  .validator((d: { statusId: string; reaction: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.reactOpenFeedStatusFn({ data } as any);
  });

export const commentOpenFeedStatusFn = createServerFn({ method: "POST" })
  .validator((d: { statusId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.commentOpenFeedStatusFn({ data } as any);
  });

export const listOpenFeedStatusCommentsFn = createServerFn({ method: "GET" })
  .validator((d: { statusId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.listOpenFeedStatusCommentsFn({ data } as any);
  });

export const searchMentionUsersFn = createServerFn({ method: "GET" })
  .validator((d: { q: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./open-feed-status.server");
    return mod.searchMentionUsersFn({ data } as any);
  });

export const deleteOpenFeedStatusFn = createServerFn({ method: "POST" })
  .validator((d: { statusId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const mod = await import("./open-feed-social.server");
    return mod.deleteOpenFeedStatusFn({ data, context });
  });
