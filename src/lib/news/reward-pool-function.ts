import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** Admin: add funding to the reader reward pool. */
export const addRewardPoolFundingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { cents: number; note?: string }) => ({
    cents: Number(d?.cents) || 0,
    note: String(d?.note ?? "").slice(0, 200),
  }))
  .handler(async ({ context, data }) => {
    const mod = await import("./reader-earn");
    return mod.addRewardPoolFunding((context as any).userId, data.cents, data.note);
  });

/** Admin: pool balances and the funding ledger. */
export const rewardPoolLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const me = await sql`select role from profiles where user_id = ${(context as any).userId} limit 1`;
    if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
    const mod = await import("./reader-earn");
    return mod.listRewardPoolLedger();
  });
