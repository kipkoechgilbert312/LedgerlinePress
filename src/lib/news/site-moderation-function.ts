import { authMiddleware, optionalAuthMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

/** Public: anyone may report. Signed-in reporters are linked to their account. */
export const submitSiteReportFn = createServerFn({ method: "POST" })
  .middleware([optionalAuthMiddleware])
  .validator((d: {
    targetType: string;
    targetId?: string;
    targetUrl?: string;
    reason: string;
    details?: string;
    reporterName?: string;
    reporterEmail?: string;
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
