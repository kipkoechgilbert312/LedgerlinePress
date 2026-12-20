import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

export const earningsControlsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./community-earnings.server")).earningsControls(uid(context)));

export const saveEarningsConfigFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await import("./community-earnings.server")).saveEarningsConfig(uid(context), data?.config || {}));

export const saveReporterRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number; enabled: boolean }) => d)
  .handler(async ({ data, context }) => (await import("./community-earnings.server")).saveReporterRule(uid(context), data));

export const sweepCommunityHoldsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { roleOf } = await import("./community-earnings.server");
    if (!["admin", "super_admin"].includes(await roleOf(uid(context)))) throw new Error("Only an administrator can run this check.");
    return (await import("./community-holds.server")).sweepCommunityHolds();
  });
