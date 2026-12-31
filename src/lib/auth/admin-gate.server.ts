/**
 * Shared admin gate for server functions. Every admin-only operation calls this first, using the
 * session's user id. It never trusts a user id sent by the browser, and it checks the role stored on
 * the profile at the time of the call. Only admin and super admin pass.
 */
import { getSql } from "@/lib/db";

const ADMIN_ROLES = ["admin", "super_admin", "superadmin"];

/** The signed-in user's id from the request context, or an empty string. */
export function userIdFromContext(context: unknown): string {
  const c = context as { user?: { id?: string }; session?: { userId?: string }; userId?: string } | undefined;
  return String(c?.user?.id || c?.session?.userId || c?.userId || "");
}

/** Throws unless the user is signed in and is an admin or super admin. Returns the verified user id. */
export async function requireAdminUserId(userId: string): Promise<string> {
  const id = String(userId || "");
  if (!id) throw new Error("Sign in required.");
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${id} limit 1`;
  const role = String((rows[0] as { role?: string } | undefined)?.role || "").toLowerCase();
  if (!ADMIN_ROLES.includes(role)) throw new Error("Admins only.");
  return id;
}
