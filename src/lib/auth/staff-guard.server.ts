import { getSql } from "@/lib/db";

/**
 * Role check for admin and staff server functions. The caller's identity comes from
 * authMiddleware (context.userId). Throws when the user is signed out or lacks a listed role.
 */
export const ADMIN_ROLES = ["admin", "super_admin"] as const;

export async function requireRole(context: unknown, roles: readonly string[] = ADMIN_ROLES): Promise<string> {
  const userId = String((context as { userId?: unknown } | undefined)?.userId ?? "").trim();
  if (!userId) throw new Error("Sign in required");
  const sql = await getSql();
  const rows = await sql`select coalesce(role, '') as role from profiles where user_id = ${userId} limit 1`;
  const role = String((rows[0] as { role?: unknown } | undefined)?.role ?? "");
  if (!roles.includes(role)) throw new Error("Not allowed for this account");
  return userId;
}
