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
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return m.hopeSettingsFn();
  });

export const hopeTermsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return m.hopeTermsFn();
  });

export const hopePolicyFn = createServerFn({ method: "GET" })
  .validator((d: { slug: HopePolicySlug }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.hopePolicyFn({ data });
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
    return m.listHopeStoriesFn({ data });
  });

export const getHopeStoryFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.getHopeStoryFn({ data });
  });

export const createHopeStoryFn = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.createHopeStoryFn({ data });
  });

export const toggleHopeLikeFn = createServerFn({ method: "POST" })
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.toggleHopeLikeFn({ data });
  });

export const addHopeCommentFn = createServerFn({ method: "POST" })
  .validator((d: { storyId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.addHopeCommentFn({ data });
  });

export const shareHopeStoryFn = createServerFn({ method: "POST" })
  .validator((d: { storyId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.shareHopeStoryFn({ data });
  });

export const reportHopeFn = createServerFn({ method: "POST" })
  .validator((d: { storyId?: string; commentId?: string; reason: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.reportHopeFn({ data });
  });

export const pledgeHopeHelpFn = createServerFn({ method: "POST" })
  .validator((d: {
    storyId: string;
    amountCents: number;
    method?: string;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.pledgeHopeHelpFn({ data });
  });

export const submitHopeVerificationFn = createServerFn({ method: "POST" })
  .validator((d: {
    fullName: string;
    idDocumentUrl?: string;
    proofNote?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.submitHopeVerificationFn({ data });
  });

export const myHopeDashboardFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return m.myHopeDashboardFn();
  });

export const adminSetHopeSettingsFn = createServerFn({ method: "POST" })
  .validator((d: Partial<HopeSettings>) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.adminSetHopeSettingsFn({ data });
  });

export const adminReviewHopeStoryFn = createServerFn({ method: "POST" })
  .validator((d: {
    storyId: string;
    status: "published" | "rejected" | "removed";
    featured?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.adminReviewHopeStoryFn({ data });
  });

export const adminReviewHopeVerificationFn = createServerFn({ method: "POST" })
  .validator((d: {
    requestId: string;
    status: "approved" | "rejected";
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.adminReviewHopeVerificationFn({ data });
  });

export const adminHopeBanUserFn = createServerFn({ method: "POST" })
  .validator((d: {
    userId: string;
    banned: boolean;
    reason?: string;
    allowEarnings?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./hope-stories.server");
    return m.adminHopeBanUserFn({ data });
  });

export const adminListHopeModerationFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./hope-stories.server");
    return m.adminListHopeModerationFn();
  });
