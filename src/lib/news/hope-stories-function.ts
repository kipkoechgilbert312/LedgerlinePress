import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

type HopePolicySlug =
  | "terms" | "privacy" | "guidelines" | "safety" | "faq"
  | "cookies" | "contact" | "about" | "monetization";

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

type HopeServerExecutor = {
  __executeServer: (options: {
    method: "GET" | "POST";
    data: unknown;
    context?: unknown;
  }) => Promise<unknown>;
};

/**
 * Execute the server implementation locally.
 * This deliberately avoids calling the inner function as an RPC,
 * which would trigger a second server-function lookup.
 */
async function invokeHopeServerFn(
  fn: HopeServerExecutor,
  method: "GET" | "POST",
  data?: unknown,
  context?: unknown,
) {
  const response = await fn.__executeServer({
    method,
    data,
    context,
  }) as {
    result?: unknown;
    error?: unknown;
  };

  if (response.error) throw response.error;
  return response.result;
}

function withHopeTimeout<T>(p: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const guard = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([p, guard]).finally(() => clearTimeout(timer));
}

// Public operations

export const hopeSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.hopeSettingsFn, "GET");
  });

export const hopeTermsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.hopeTermsFn, "GET");
  });

export const hopePolicyFn = createServerFn({ method: "GET" })
  .validator((d: { slug: HopePolicySlug }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.hopePolicyFn, "GET", data);
  });

export const listHopeStoriesFn = createServerFn({ method: "GET" })
  .validator((d: {
    q?: string;
    category?: string;
    seekingHelp?: boolean;
    limit?: number;
    offset?: number;
  } = {}) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.listHopeStoriesFn, "GET", data);
  });

export const getHopeStoryFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.getHopeStoryFn, "GET", data);
  });

// Authenticated member operations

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
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.createHopeStoryFn, "POST", data, context);
  });

export const toggleHopeLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.toggleHopeLikeFn, "POST", data, context);
  });

export const addHopeCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.addHopeCommentFn, "POST", data, context);
  });

export const shareHopeStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.shareHopeStoryFn, "POST", data, context);
  });

export const reportHopeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId?: string; commentId?: string; reason: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.reportHopeFn, "POST", data, context);
  });

export const pledgeHopeHelpFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    storyId: string;
    amountCents: number;
    method?: string;
    note?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.pledgeHopeHelpFn, "POST", data, context);
  });

export const submitHopeVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    proofNote?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.submitHopeVerificationFn, "POST", data, context);
  });

export const myHopeDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const m = await import("./hope-stories.server");
    return withHopeTimeout(
      invokeHopeServerFn(m.myHopeDashboardFn, "GET", undefined, context),
      15000,
      "Hope dashboard took too long to load. Please try again.",
    );
  });

// Staff operations

export const adminSetHopeSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<HopeSettings>) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.adminSetHopeSettingsFn, "POST", data, context);
  });

export const adminReviewHopeStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    storyId: string;
    status: "published" | "rejected" | "removed";
    featured?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.adminReviewHopeStoryFn, "POST", data, context);
  });

export const adminReviewHopeVerificationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    requestId: string;
    status: "approved" | "rejected";
    note?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.adminReviewHopeVerificationFn, "POST", data, context);
  });

export const adminHopeBanUserFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    userId: string;
    banned: boolean;
    reason?: string;
    allowEarnings?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.adminHopeBanUserFn, "POST", data, context);
  });

export const adminListHopeModerationFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const m = await import("./hope-stories.server");
    return invokeHopeServerFn(m.adminListHopeModerationFn, "GET", undefined, context);
  });
export const listHopeHomeFn = createServerFn({ method: "GET" })
  .middleware([optionalAuthMiddleware])
  .validator((d: { sort?: string; category?: string; seekingHelp?: boolean; verifiedOnly?: boolean; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./hope-stories.server");
    return mod.listHopeHome(data, String((context as any)?.userId || ""));
  });

// ── Staff and creator functions ──────────────────────────────────
export const adminHopeStoriesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; q?: string } = {}) => d)
  .handler(async ({ data, context }) => (await import("./hope-stories.server")).adminHopeStories(String((context as any)?.userId || ""), data));

export const adminHopeStoryUpdateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await import("./hope-stories.server")).adminHopeStoryUpdate(String((context as any)?.userId || ""), data));

export const adminHopeStoryDeleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data, context }) => (await import("./hope-stories.server")).adminHopeStoryDelete(String((context as any)?.userId || ""), data.storyId));

export const adminHopeCreatorsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./hope-stories.server")).adminHopeCreators(String((context as any)?.userId || "")));

export const adminHopeRewardRulesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./hope-stories.server")).adminHopeRewardRules(String((context as any)?.userId || "")));

export const adminHopeRewardRuleSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; amountCents: number; enabled: boolean }) => d)
  .handler(async ({ data, context }) => (await import("./hope-stories.server")).adminHopeRewardRuleSave(String((context as any)?.userId || ""), data));

export const hopeCreatorStudioFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./hope-stories.server")).hopeCreatorStudio(String((context as any)?.userId || "")));
