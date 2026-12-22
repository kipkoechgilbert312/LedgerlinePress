import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

/** The signed-in user's own saved payout details, for pre-filling the form. */
export const myPayoutDetailsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ payment_method: string | null; payment_details: string | null }>`
      select payment_method, payment_details from profiles where user_id = ${context.userId}
    `;
    let saved: Record<string, unknown> = {};
    try {
      saved = JSON.parse(rows[0]?.payment_details || "{}") || {};
    } catch {
      saved = {};
    }
    const field = (k: string) => String(saved[k] || "");
    return {
      method: String(rows[0]?.payment_method || ""),
      accountName: field("accountName"),
      bankName: field("bankName"),
      accountNumber: field("accountNumber"),
      branch: field("branch"),
      phone: field("phone"),
      paypalEmail: field("paypalEmail"),
    };
  });
