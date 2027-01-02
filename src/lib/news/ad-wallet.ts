import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const myAdWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = String((context as any).userId || "");
    const { ensureAdWallet } = await import("./ad-wallet.server");
    await ensureAdWallet();
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const w = await sql`select balance_cents from ad_wallets where user_id = ${userId}`;
    const history = await sql`select ref, amount_cents, note, created_at::text as at from ad_wallet_ledger
      where user_id = ${userId} order by created_at desc limit 50`;
    return { balanceCents: Number(w[0]?.balance_cents || 0), history };
  });
