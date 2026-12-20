import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listPayoutReconciliationQueueFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    const m = await import("./payout-reconciliation.server");
    // Admin gate inside server module on resolve; list still requires auth
    return m.listPayoutReconciliationQueue(data || {});
  });

export const resolvePayoutReconciliationItemFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required.");
    const m = await import("./payout-reconciliation.server");
    return m.resolvePayoutReconciliationItem({
      ...data,
      adminUserId: userId,
    });
  });
