import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const submitSiteReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    targetType: string;
    targetId?: string;
    targetUrl?: string;
    reason: string;
    details?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./site-moderation.server");
    return m.submitSiteReportFn({ data, context });
  });

export const adminListSiteReportsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./site-moderation.server");
    return m.adminListSiteReportsFn({ context });
  });

export const adminActionSiteReportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    reportId: string;
    action: "dismiss" | "block_user" | "actioned";
    targetUserId?: string;
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./site-moderation.server");
    return m.adminActionSiteReportFn({ data, context });
  });

export const adminResolveMonitorHitFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: "reviewed" | "dismissed" }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./site-moderation.server");
    return m.adminResolveMonitorHitFn({ data, context });
  });
