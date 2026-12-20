import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

export const myLeadCreditsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.userId || null;

    if (!userId) return { balance: 0 };

    const db = await getDb();
    const result = await db.query(
      "select balance from lead_credit_accounts where user_id = $1",
      [userId],
    );

    const row = result?.rows?.[0] ?? null;
    return { balance: Number(row?.balance || 0) };
  });
