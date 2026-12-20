import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function needUser(context: any) {
  const userId = context?.userId;
  if (!userId) throw new Error("Sign in required");
  return userId as string;
}

export const communityBookmarkStateFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = needUser(context);
    const mod = await import("./community-bookmarks.server");
    return { bookmarked: await mod.isCommunityBookmarked(userId, data.postId) };
  });

export const toggleCommunityBookmarkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = needUser(context);
    const mod = await import("./community-bookmarks.server");
    return mod.toggleCommunityBookmark(userId, data.postId);
  });

export const listCommunityBookmarksFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = needUser(context);
    const mod = await import("./community-bookmarks.server");
    return mod.listCommunityBookmarks(userId);
  });
