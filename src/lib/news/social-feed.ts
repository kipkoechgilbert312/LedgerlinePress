/**
 * Client-safe server-function entry points for the community feed.
 * Database implementation lives in social-feed.server.ts.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const socialSettingsPublicFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./social-feed.server")).getSocialSettings());

export const socialFeedFn = createServerFn({ method: "GET" })
  .validator((d: { cursor?: string; category?: string } | undefined) => d || {})
  .handler(async ({ data }) => (await import("./social-feed.server")).listFeed(data || {}));

export const socialFeedAuthFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { cursor?: string; category?: string } | undefined) => d || {})
  .handler(async ({ context, data }) =>
    (await import("./social-feed.server")).listFeed({ ...data, viewerId: ((context as any).userId || (context as any).user?.id) }),
  );

export const createSocialPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { body: string; imageUrl: string; category?: string; postKind?: string; quoteBg?: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) return { ok: false, message: "Sign in to post." };
    return (await import("./social-feed.server")).createPost({ userId: ((context as any).userId || (context as any).user?.id), ...data });
  });

export const socialViewFn = createServerFn({ method: "POST" })
  .validator((d: { postId: string; viewerKey: string }) => d)
  .handler(async ({ data }) => {
    await (await import("./social-feed.server")).recordPostView(data.postId, data.viewerKey);
    return { ok: true };
  });

export const socialLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).togglePostLike(((context as any).userId || (context as any).user?.id), data.postId);
  });

export const socialCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    const m = await import("./social-feed.server");
    await m.addPostComment(((context as any).userId || (context as any).user?.id), data.postId, data.body);
    return m.listPostComments(data.postId);
  });

export const socialCommentsFn = createServerFn({ method: "GET" })
  .validator((d: { postId: string }) => d)
  .handler(async ({ data }) => (await import("./social-feed.server")).listPostComments(data.postId));

export const socialShareFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    await (await import("./social-feed.server")).sharePost(((context as any).userId || (context as any).user?.id), data.postId);
    return { ok: true };
  });

export const friendRequestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { toUserId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).sendFriendRequest(((context as any).userId || (context as any).user?.id), data.toUserId);
  });

export const friendRespondFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; accept: boolean }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).respondFriendRequest(((context as any).userId || (context as any).user?.id), data.requestId, data.accept);
  });

export const friendRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) return [];
    return (await import("./social-feed.server")).listFriendRequests(((context as any).userId || (context as any).user?.id));
  });

export const friendsListFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) return [];
    return (await import("./social-feed.server")).listFriends(((context as any).userId || (context as any).user?.id));
  });

export const mySocialStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).mySocialStats(((context as any).userId || (context as any).user?.id));
  });

export const saveSocialSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).saveSocialSettings(((context as any).userId || (context as any).user?.id), data);
  });

export const socialSettingsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).getSocialSettings();
  });

export const adminPendingSocialFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).adminListPendingPosts(((context as any).userId || (context as any).user?.id));
  });

export const adminModerateSocialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; decision: "published" | "rejected" | "hidden" }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).adminModeratePost(((context as any).userId || (context as any).user?.id), data.postId, data.decision);
  });

export const unfriendFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { otherUserId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).unfriend(((context as any).userId || (context as any).user?.id), data.otherUserId);
  });

export const unfollowSocialFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { followingId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).unfollowSocialUser(((context as any).userId || (context as any).user?.id), data.followingId);
  });

export const listQuoteBackgroundsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./social-feed.server")).listQuoteBackgrounds());

export const followHashtagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { tag: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).followHashtag(((context as any).userId || (context as any).user?.id), data.tag);
  });

export const followUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).followUser(((context as any).userId || (context as any).user?.id), data.userId);
  });

export const encourageFollowFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { friendId: string }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).encourageFollow(data.friendId);
  });

export const myCreatorDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).getMyCreatorDashboard(((context as any).userId || (context as any).user?.id));
  });

export const saveCreatorPaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { paymentMethod: string; paymentDetails: string; paymentPhone?: string; paymentName?: string; autoBatchOptIn?: boolean }) => d)
  .handler(async ({ context, data }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).saveCreatorPayment(((context as any).userId || (context as any).user?.id), data);
  });

export const runSocialAutoBatchFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!(context as any).userId && !(context as any).user?.id) throw new Error("Sign in");
    return (await import("./social-feed.server")).runSocialAutoBatchForAdmin(((context as any).userId || (context as any).user?.id));
  });
