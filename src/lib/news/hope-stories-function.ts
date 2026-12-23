import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

type HopePolicySlug =
  | "terms"
  | "privacy"
  | "guidelines"
  | "safety"
  | "faq"
  | "cookies"
  | "contact"
  | "about"
  | "monetization";

type HopeSettings = {
  enabled: boolean;
  premiumRequired: boolean;
  dashboardPremium: boolean;
  postingRequiresVerified: boolean;
  earningsEnabled: boolean;
  helpRequestsEnabled: boolean;
  moderationMode: "open" | "review";
  pageTitle: string;
  pageSubtitle: string;
  termsMd: string;
  privacyMd: string;
  guidelinesMd: string;
  safetyMd: string;
  faqMd: string;
  cookiesMd: string;
  contactMd: string;
  aboutMd: string;
  monetizationMd: string;
};

export const hopeSettingsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./hope-stories.server");
    return m.hopeSettingsFn({ context });
  });

export const hopeTermsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./hope-stories.server");
    return m.hopeTermsFn({ context });
  });

export const hopePolicyFn = createServerFn({ method: "GET" })
  .validator((d: { slug: HopePolicySlug }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.hopePolicyFn({ data, context });
  });

export const listHopeStoriesFn = createServerFn({ method: "GET" })
  .validator((d: {
    q?: string;
    category?: string;
    seekingHelp?: boolean;
    limit?: number;
    offset?: number;
  } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.listHopeStoriesFn({ data, context });
  });

export const getHopeStoryFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.getHopeStoryFn({ data, context });
  });

export const createHopeStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    title: string;
    body: string;
    category?: string;
    seekingHelp?: boolean;
    helpGoalCents?: number;
    paymentMethod?: string;
    paymentDetails?: string;
    locationName?: string;
    images?: { url: string; caption?: string }[];
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.createHopeStoryFn({ data, context });
  });

export const toggleHopeLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.toggleHopeLikeFn({ data, context });
  });

export const addHopeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.addHopeCommentFn({ data, context });
  });

/** Public share counter — works signed-out; auth optional for author rewards. */
export const shareHopeStoryFn = createServerFn({ method: "POST" })
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.shareHopeStoryFn({ data, context });
  });

/** Genuine view: call once per browser session from the client. */
export const recordHopeViewFn = createServerFn({ method: "POST" })
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.recordHopeViewFn({ data, context });
  });

export const reportHopeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId?: string; commentId?: string; reason: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.reportHopeFn({ data, context });
  });

export const pledgeHopeHelpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    storyId: string;
    amountCents: number;
    method?: string;
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.pledgeHopeHelpFn({ data, context });
  });

export const submitHopeVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    proofNote?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.submitHopeVerificationFn({ data, context });
  });

export const myHopeDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./hope-stories.server");
    return m.myHopeDashboardFn({ context });
  });

export const adminSetHopeSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<HopeSettings>) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.adminSetHopeSettingsFn({ data, context });
  });

export const adminReviewHopeStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    storyId: string;
    status: "published" | "rejected" | "removed";
    featured?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.adminReviewHopeStoryFn({ data, context });
  });

export const adminReviewHopeVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    requestId: string;
    status: "approved" | "rejected";
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.adminReviewHopeVerificationFn({ data, context });
  });

export const adminHopeBanUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    userId: string;
    banned: boolean;
    reason?: string;
    allowEarnings?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-stories.server");
    return m.adminHopeBanUserFn({ data, context });
  });

export const adminListHopeModerationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./hope-stories.server");
    return m.adminListHopeModerationFn({ context });
  });

// ── Advanced comment moderation + retention ──────────────────────

export const adminListHopeCommentsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.adminListHopeCommentsFn({ data, context });
  });

export const adminModerateHopeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { commentId: string; action: "hide" | "restore" | "remove" }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.adminModerateHopeCommentFn({ data, context });
  });

export const reportHopeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { commentId: string; reason?: string; details?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.reportHopeCommentFn({ data, context });
  });

export const recordHopeReaderEventFn = createServerFn({ method: "POST" })
  .validator((d: { visitorKey: string; storyId?: string; eventType?: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.recordHopeReaderEventFn({ data, context });
  });

export const hopeRetentionSummaryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { days?: number } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.hopeRetentionSummaryFn({ data, context });
  });

export const myHopeRetentionFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { days?: number } = {}) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./hope-moderation-retention.server");
    return m.myHopeRetentionFn({ data, context });
  });
