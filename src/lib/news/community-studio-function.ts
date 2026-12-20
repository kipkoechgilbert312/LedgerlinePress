import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./community-studio.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const contributorListPostsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string }) => d || {})
  .handler(async ({ data, context }) => (await srv()).contributorListPosts(uid(context), String(data?.status || "")));

export const contributorSavePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).contributorSavePost(uid(context), data));

export const contributorDeletePostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => (await srv()).contributorDeletePost(uid(context), String(data?.id || "")));

export const contributorPinPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string | null }) => d)
  .handler(async ({ data, context }) => (await srv()).contributorPinPost(uid(context), data?.id ? String(data.id) : null));

export const contributorStatsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { days?: number }) => d || {})
  .handler(async ({ data, context }) => (await srv()).contributorStats(uid(context), data?.days));

export const contributorAppealFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; reason: string }) => d)
  .handler(async ({ data, context }) => (await srv()).contributorAppeal(uid(context), String(data?.postId || ""), String(data?.reason || "")));

export const staffListAppealsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string }) => d || {})
  .handler(async ({ data, context }) => (await srv()).staffListAppeals(uid(context), String(data?.status || "open")));

export const staffDecideAppealFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { appealId: string; outcome: "upheld" | "overturned" }) => d)
  .handler(async ({ data, context }) => (await srv()).staffDecideAppeal(uid(context), String(data?.appealId || ""), data?.outcome));

export const contributorCommentsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) => (await srv()).contributorComments(uid(context), String(data?.postId || "")));

export const contributorReplyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string }) => d)
  .handler(async ({ data, context }) => (await srv()).contributorReply(uid(context), String(data?.postId || ""), String(data?.body || "")));

export const commentFlagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { commentId: string; reason: string }) => d)
  .handler(async ({ data, context }) => (await srv()).commentFlag(uid(context), String(data?.commentId || ""), String(data?.reason || "")));

export const staffListCommentFlagsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string }) => d || {})
  .handler(async ({ data, context }) => (await srv()).staffListCommentFlags(uid(context), String(data?.status || "open")));

export const staffResolveCommentFlagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { flagId: string; action: "dismiss" | "hide" }) => d)
  .handler(async ({ data, context }) => (await srv()).staffResolveCommentFlag(uid(context), String(data?.flagId || ""), data?.action));

export const contributorEarningsStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./community-earnings.server")).contributorEarningsStatus(uid(context)));
