import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const serviceAccessSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      return await (await import("./community-reporters.server")).getServiceAccessSettings();
    } catch {
      return {
        requireRegistrationForServices: true,
        communityReportersEnabled: true,
        moderationMode: "review" as const,
        rewardsEnabled: true,
        adsEnabledSitewide: true,
      };
    }
  });

export const listCommunityReporterPostsFn = createServerFn({ method: "GET" })
  .validator((data: { limit?: number; status?: string } = {}) => data)
  .handler(async ({ data }) => {
    try {
      const mod = await import("./community-reporters.server");
      const result = await mod.listCommunityReporterPostsInternal(data || {});
      if (!result || typeof result !== "object") {
        return { settings: { communityReportersEnabled: true }, posts: [] };
      }
      if (!Array.isArray((result as any).posts)) {
        (result as any).posts = [];
      }
      return result;
    } catch (err) {
      console.error("[listCommunityReporterPostsFn]", err);
      return { settings: { communityReportersEnabled: true }, posts: [] };
    }
  });

export const submitCommunityReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: {
      title: string;
      body: string;
      category?: string;
      locationName?: string;
      mediaUrls?: string[];
      consentGiven: boolean;
      consentNote?: string;
    }) => data,
  )
  .handler(async ({ data, context }) => {
    const mod = await import("./community-reporters.server");
    return mod.submitCommunityReportCore(context.userId, data);
  });

export const myReporterDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    try {
      const mod = await import("./community-reporters.server");
      const result = await mod.myReporterDashboardCore(context.userId);
      if (!result || typeof result !== "object") {
        return { settings: {}, profile: null, posts: [], submissions: [] };
      }
      if (!Array.isArray((result as any).posts)) {
        (result as any).posts = Array.isArray((result as any).submissions)
          ? (result as any).submissions
          : [];
      }
      if (!Array.isArray((result as any).submissions)) {
        (result as any).submissions = (result as any).posts;
      }
      return result;
    } catch (err) {
      console.error("[myReporterDashboardFn]", err);
      return { settings: {}, profile: null, posts: [], submissions: [] };
    }
  });

export const applyCommunityReporterFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./community-reporters.server")).applyCommunityReporter(context),
  );

export const adminReviewReporterSubmissionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: {
      id: string;
      action: "approve" | "reject" | "publish";
      note?: string;
      rewardCents?: number;
    }) => data,
  )
  .handler(async ({ data, context }) => {
    const mod = await import("./community-reporters.server");
    return (mod as any).adminReviewReporterSubmissionCore?.(context.userId, data) ??
      { ok: false, error: "Review not available" };
  });

export const adminAssignPageManagerFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: {
      pageKey: string;
      userId: string;
      role?: string;
      canModerate?: boolean;
      canPublish?: boolean;
      canManageAds?: boolean;
      active?: boolean;
    }) => data,
  )
  .handler(async ({ data }) =>
    (await import("./community-reporters.server")).adminAssignPageManagerFn({ data } as any),
  );

export const adminListPageManagersFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((data: { pageKey?: string } = {}) => data)
  .handler(async ({ data }) =>
    (await import("./community-reporters.server")).adminListPageManagersFn({ data } as any),
  );

export const adminSetServiceAccessFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (data: Partial<{
      requireRegistrationForServices: boolean;
      communityReportersEnabled: boolean;
      moderationMode: string;
      rewardsEnabled: boolean;
      adsEnabledSitewide: boolean;
    }>) => data,
  )
  .handler(async ({ data }) =>
    (await import("./community-reporters.server")).adminSetServiceAccessFn({ data } as any),
  );
