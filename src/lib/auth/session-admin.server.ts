/** Staff: sign every other member out at once. The admin who runs it stays signed in. */
import { getSql } from "@/lib/db";

export async function signOutAllOtherSessions(actorId: string): Promise<{ ok: true; signedOut: number }> {
  if (!actorId) throw new Error("Sign in as an administrator.");
  const sql = await getSql();
  const r = await sql.query(`select role from profiles where user_id = $1 limit 1`, [actorId]);
  const role = String((r[0] as any)?.role || "").toLowerCase();
  if (role !== "admin" && role !== "super_admin") throw new Error("Administrators only.");
  const del = await sql.query(
    `delete from "session" where "userId" <> $1 returning id`,
    [actorId],
  );
  return { ok: true, signedOut: (del as any[]).length };
}
