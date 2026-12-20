import { createServerFn } from "@tanstack/react-start";

export const submitSiteReportFn = createServerFn({ method: "POST" })
  .validator((d: {
    targetType: string;
    targetId?: string;
    targetUrl?: string;
    reason: string;
    details?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./site-moderation.server");
    return m.submitSiteReportFn({ data });
  });

export const adminListSiteReportsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./site-moderation.server");
    return m.adminListSiteReportsFn();
  });

export const adminActionSiteReportFn = createServerFn({ method: "POST" })
  .validator((d: {
    reportId: string;
    action: "dismiss" | "block_user" | "actioned";
    targetUserId?: string;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./site-moderation.server");
    return m.adminActionSiteReportFn({ data });
  });

export const adminResolveMonitorHitFn = createServerFn({ method: "POST" })
  .validator((d: { id: string; status: "reviewed" | "dismissed" }) => d)
  .handler(async ({ data }) => {
    const m = await import("./site-moderation.server");
    return m.adminResolveMonitorHitFn({ data });
  });
