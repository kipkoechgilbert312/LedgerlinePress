import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Admin: the reward policy report, flags and the pool ledger. */
export const rewardPolicyReportFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./reward-policy.server");
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
    const [report, flags] = await Promise.all([mod.rewardFinancialReport(), mod.listRewardFlags()]);
    return { report, flags };
  });

/** Admin: allocate the configured share of net ad revenue to the pools. */
export const allocateAdRevenueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { netRevenueCents: number; period?: string }) => ({
    netRevenueCents: Number(d?.netRevenueCents) || 0,
    period: String(d?.period ?? "").slice(0, 120),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./reward-policy.server");
    return mod.allocateAdRevenue((context as any).userId, data.netRevenueCents, data.period);
  });

/** Admin: clear a fraud flag after review. */
export const clearRewardFlagFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { flagId: string }) => ({ flagId: String(d?.flagId ?? "").slice(0, 80) }))
  .handler(async ({ context, data }) => {
    const mod = await import("./reward-policy.server");
    return mod.clearRewardFlag((context as any).userId, data.flagId);
  });
