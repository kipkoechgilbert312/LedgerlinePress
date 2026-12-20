import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const communityAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { days?: number }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await import("./community-analytics.server");
    return mod.categoryAnalytics((context as any)?.userId, data.days);
  });
