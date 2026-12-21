import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const heartBridgeSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => (await import("./heartbridge.server")).heartBridgeSettingsFn()) as any;

export const listHeartBridgeFn = createServerFn({ method: "GET" })
  .validator((d: { q?: string; category?: string; kind?: string; sort?: string; limit?: number; offset?: number }) => d)
  .handler(async ({ data }) => (await import("./heartbridge.server")).listHeartBridgeFn({ data })) as any;

export const getHeartBridgeRequestFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).getHeartBridgeRequestFn({ data, context: context || {} })) as any;

export const createHeartBridgeRequestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    kind?: string; title: string; body: string; teaser?: string;
    isPaywalled?: boolean; unlockPriceCents?: number; category?: string;
    seeking?: string; isAnonymous?: boolean; isPremiumPost?: boolean;
    imageUrl?: string; imageConsent?: boolean; successOutcome?: string;
  }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).createHeartBridgeRequestFn({ data, context })) as any;

export const toggleHeartBridgeLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).toggleHeartBridgeLikeFn({ data, context })) as any;

export const reactHeartBridgeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; reaction: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).reactHeartBridgeFn({ data, context })) as any;

export const addHeartBridgeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).addHeartBridgeCommentFn({ data, context })) as any;

export const shareHeartBridgeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).shareHeartBridgeFn({ data, context })) as any;

export const reportHeartBridgeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId?: string; commentId?: string; reason: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).reportHeartBridgeFn({ data, context })) as any;

export const recordHeartBridgeUnlockFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; amountCents?: number; method?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).recordHeartBridgeUnlockFn({ data, context })) as any;

export const adminListHeartBridgeModerationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./heartbridge.server")).adminListHeartBridgeModerationFn({ context })) as any;

export const adminReviewHeartBridgeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "publish" | "reject" | "remove"; note?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).adminReviewHeartBridgeFn({ data, context })) as any;

export const adminSetHeartBridgeSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<{
    enabled: boolean; moderationMode: string; pageTitle: string;
    pageSubtitle: string; premiumPostCents: number; unlockCents: number;
    adsEnabled: boolean; guestAdvice: boolean; guidelinesMd: string; aboutMd: string;
  }>) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).adminSetHeartBridgeSettingsFn({ data, context })) as any;

export const reactHeartBridgeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { commentId: string; reaction?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).reactHeartBridgeCommentFn({ data, context })) as any;

export const listHeartBridgeProfilesFn = createServerFn({ method: "GET" })
  .validator((d: { gender?: string; seeking?: string; q?: string; intention?: string; limit?: number; offset?: number }) => d)
  .handler(async ({ data }) => (await import("./heartbridge.server")).listHeartBridgeProfilesFn({ data })) as any;

export const getHeartBridgeProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).getHeartBridgeProfileFn({ data, context })) as any;

export const saveMyHeartBridgeProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    displayName?: string; age?: number; gender?: string; seeking?: string;
    country?: string; county?: string; town?: string; education?: string;
    occupation?: string; bio?: string; lookingFor?: string; intention?: string;
    tags?: string; phonePrivate?: string; emailPrivate?: string;
    sharePhone?: boolean; shareEmail?: boolean; profilePublic?: boolean;
    avatarUrl?: string; avatarStyle?: string; dob?: string;
  }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).saveMyHeartBridgeProfileFn({ data, context })) as any;

export const likeHeartBridgeProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).likeHeartBridgeProfileFn({ data, context })) as any;

export const recordContactUnlockFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { profileUserId: string; amountCents?: number; method?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).recordContactUnlockFn({ data, context })) as any;

export const myHeartBridgeDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./heartbridge.server")).myHeartBridgeDashboardFn({ context })) as any;

export const adminFeatureHeartBridgeStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; featured: boolean }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).adminFeatureHeartBridgeStoryFn({ data, context })) as any;

export const adminApproveHeartBridgeProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; approved: boolean }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).adminApproveHeartBridgeProfileFn({ data, context })) as any;

export const requestHeartBridgeWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; method?: string; payoutDetails?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).requestHeartBridgeWithdrawalFn({ data, context })) as any;

export const adminProcessHeartBridgeWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "paid" | "reject"; note?: string; payoutRef?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).adminProcessHeartBridgeWithdrawalFn({ data, context })) as any;

export const hasHeartBridgeAccessFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { ownerId: string; accessType: string; targetId?: string }) => d)
  .handler(async ({ data, context }) => (await import("./heartbridge.server")).hasHeartBridgeAccessFn({ data, context })) as any;
