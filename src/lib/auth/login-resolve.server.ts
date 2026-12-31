/**
 * Chooses which account a sign-in should use, so the browser makes ONE sign-in request.
 * Priority:
 *  1. On the generic /login page, a staff account (admin, super admin, editor) with this email.
 *  2. The account for the page the person is using (service-scoped email).
 *  3. The main account for the email.
 * Nothing is revealed about a password. Only the email address to try is returned.
 */
import { getSql } from "@/lib/db";
import { normalizeHumanEmail, toServiceAuthEmail } from "./service-identity";

const STAFF = ["admin", "super_admin", "editor"];

export async function resolveLoginEmail(humanRaw: string, kind: string): Promise<string> {
  const human = normalizeHumanEmail(humanRaw);
  const scoped = toServiceAuthEmail(kind, human);
  const admin = kind === "subscriber" ? toServiceAuthEmail("admin", human) : null;
  const candidates = [admin, scoped, human].filter((x): x is string => Boolean(x)).map((x) => x.toLowerCase());

  const sql = await getSql();
  const rows: any[] = await sql`
    select lower(u.email) as email, coalesce(p.role, '') as role
    from "user" u left join profiles p on p.user_id = u.id
    where lower(u.email) = any(${candidates}::text[])
  `;
  const roleOf = new Map(rows.map((r) => [String(r.email), String(r.role)]));

  if (admin && STAFF.includes(roleOf.get(admin.toLowerCase()) || "")) return admin;
  if (roleOf.has(scoped.toLowerCase())) return scoped;
  if (roleOf.has(human.toLowerCase())) return human;
  return scoped;
}
