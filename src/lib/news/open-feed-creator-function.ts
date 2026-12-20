import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./open-feed-creator.server");

export const openFeedSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await server();
  return mod.getOpenFeedSettings();
});

export const saveOpenFeedSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.saveOpenFeedSettings(context, data);
  });

export const openFeedLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; reaction?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.engageLike(context, data.postId, data.reaction || "like");
  });

export const openFeedCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.engageComment(context, data.postId, data.body, data.parentId || "");
  });

export const openFeedShareFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.engageShare(context, data.postId);
  });

export const openFeedSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.engageSave(context, data.postId);
  });

export const openFeedListCommentsFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.listComments(data.postId);
  });

export const openFeedFollowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { targetId: string }) => d)
  .handler(async ({ data, context }) => {
    try {
      const mod = await server();
      const res = await mod.followUser(context, data?.targetId || "");
      // Always return a shape with `following` so clients never crash
      if (res && typeof res === "object" && "following" in res) return res;
      return { ok: true, following: Boolean((res as any)?.following) };
    } catch (e: any) {
      console.error("[openFeedFollowFn]", e);
      return { ok: false, following: false, error: e?.message || "Follow failed" };
    }
  });

export const openFeedUpdateProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.updateCreatorProfile(context, data);
  });

export const openFeedCreatorDashFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    return mod.getCreatorDashboard(context);
  });

export const openFeedRequestPayoutFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await server();
    return mod.requestPayout(context);
  });

export const openFeedApplyMonetizationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { depositRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.applyMonetization(context, data.depositRef || "");
  });

export const openFeedAdminMonetizationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { applicationId: string; approve: boolean; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.adminDecideMonetization(context, data.applicationId, data.approve, data.note || "");
  });

export const openFeedCreatePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { body?: string; imageUrl?: string; videoUrl?: string; locationName?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.createPost(context, data);
  });


export const openFeedDeletePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await server();
    return mod.deleteOwnPost(context, data.postId);
  });

export const openFeedPublicProfileFn = createServerFn({ method: "GET" })
  .validator((d: { handleOrId: string }) => d)
  .handler(async ({ data }) => {
    const mod = await server();
    return mod.getPublicProfile(data.handleOrId);
  });
