/** One place that answers "who is calling?" and "are they an admin?". */
import { getDb } from "@/lib/db";
import { inSystemContext } from "@/lib/system-context.server";

export function callerId(ctx: any): string | null {
  return ctx?.userId || ctx?.user?.id || ctx?.session?.userId || null;
}

export async function callerIsAdmin(ctx: any): Promise<boolean> {
  // The token-checked M-Pesa callback is trusted server work.
  if (inSystemContext()) return true;
  const userId = callerId(ctx);
  if (!userId) return false;
  const db = await getDb();
  const r: any = await db.query(`select role from profiles where user_id = $1`, [userId]);
  const role = (r?.rows ?? r ?? [])[0]?.role;
  return role === "admin" || role === "super_admin";
}
