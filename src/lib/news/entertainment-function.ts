import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const entertainmentSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("./entertainment.server")).getEntertainmentSettings(),
);

export const listEntertainmentPostsFn = createServerFn({ method: "GET" })
  .validator((d: {
    q?: string;
    category?: string;
    sort?: string;
    kind?: string;
    limit?: number;
    offset?: number;
    featuredOnly?: boolean;
  } = {}) => d)
  .handler(async ({ data }) => (await import("./entertainment.server")).listEntertainmentPosts(data || {}));

export const getEntertainmentPostFn = createServerFn({ method: "GET" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const m = await import("./entertainment.server");
    const uid = (context as any)?.userId as string | undefined;
    return m.getEntertainmentPost(data.id, uid);
  });

export const createEntertainmentPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).createEntertainmentPost(data, context),
  );

export const toggleEntertainmentLikeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).toggleEntertainmentLike(data.postId, context),
  );

export const addEntertainmentCommentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; body: string; parentId?: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).addEntertainmentComment(data, context),
  );

export const shareEntertainmentPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).shareEntertainmentPost(data.postId, context),
  );

export const saveEntertainmentPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).saveEntertainmentPost(data.postId, context),
  );

export const followEntertainmentCreatorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { creatorId: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).followEntertainmentCreator(data.creatorId, context),
  );

export const reportEntertainmentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId?: string; reason: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).reportEntertainment(data, context),
  );

export const myEntertainmentDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./entertainment.server")).myEntertainmentDashboard(context),
  );

export const listEntertainmentCompetitionsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await import("./entertainment.server")).listCompetitions(),
);

export const adminCreateEntertainmentCompetitionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).adminCreateCompetition(data, context),
  );

export const adminModerateEntertainmentPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; featured?: boolean }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).adminModeratePost(data, context),
  );

export const adminListEntertainmentPostsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./entertainment.server")).adminListEntertainmentPosts(context),
  );

export const adminListEntertainmentCreatorsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./entertainment.server")).adminListEntertainmentCreators(context),
  );

export const adminListEntertainmentEarningsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) =>
    (await import("./entertainment.server")).adminListEntertainmentEarnings(context),
  );

export const adminSetEntertainmentCreatorStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; action: "suspend" | "restore" }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).adminSetEntertainmentCreatorStatus(data, context),
  );

export const adminCreditEntertainmentEarningsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; amountCents: number; note?: string }) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).adminCreditEntertainmentEarnings(data, context),
  );

export const adminSaveEntertainmentSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) =>
    (await import("./entertainment.server")).adminSaveEntertainmentSettings(data as any, context),
  );
