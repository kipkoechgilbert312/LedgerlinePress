import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./content-monitor.server");

export const recordContentEngagementFn = createServerFn({ method: "POST" })
  .validator((d: {
    ownerUserId?: string;
    contentType: string;
    contentId: string;
    contentTitle?: string;
    eventType: string;
    meta?: string;
  }) => d)
  .handler(async ({ data }) =>
    (await server()).recordContentEngagementFn(data),
  );

export const myContentMonitorFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { days?: number; contentType?: string }) => d || {})
  .handler(async ({ data, context }) =>
    (await server()).myContentMonitorFn(context.userId, data),
  );

export const myDashboardAnalyticsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d?: { days?: number }) => d || {})
  .handler(async ({ data, context }) =>
    (await server()).myDashboardAnalyticsFn(context.userId, data),
  );
