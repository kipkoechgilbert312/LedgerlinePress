import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const scanRevivalOpportunitiesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { limit?: number; minAgeDays?: number }) => d)
  .handler(async ({ data, context }) => {
    const { requireStaffProxy, scanRevivalOpportunities } = await import("./content-intelligence-staff");
    await requireStaffProxy(context);
    return scanRevivalOpportunities(data || {});
  });

export const listRevivalActionsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; limit?: number }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await import("./content-intelligence.server");
    return mod.listRevivalActions(context, data);
  });

export const transitionRevivalActionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { actionId: string; status: string; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./content-intelligence.server");
    return mod.transitionRevivalAction(data, context);
  });

export const intelligenceOverviewFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./content-intelligence.server");
    return mod.runIntelligenceOverview(context);
  });

export const getActiveRediscoveryItemsFn = createServerFn({ method: "GET" })
  .validator((d: { placement?: string; limit?: number; viewerKey?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./content-intelligence.server");
    return mod.getActiveRediscoveryItems(data);
  });

export const trackRediscoveryEventFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      actionId: string;
      placement: string;
      eventType: "impression" | "click";
      viewerKey?: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const mod = await import("./content-intelligence.server");
    return mod.trackRediscoveryEvent(data);
  });

export const auditArticleMediaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { limit?: number }) => d || {})
  .handler(async ({ data, context }) => {
    const mod = await import("./content-intelligence.server");
    await mod.runIntelligenceOverview(context); // staff gate
    return mod.auditArticleMedia(data);
  });

export const listMediaAuditFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./content-intelligence.server");
    return mod.listMediaAudit(context);
  });

export const generateSocialCaptionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { actionId: string }) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./content-intelligence.server");
    return mod.generateSocialCaptions(data.actionId, context);
  });
