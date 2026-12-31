/**
 * Chooses which account a sign-in uses. One person can have several identities for the same email
 * (main account, one per page type, and the admin identity). Priority:
 *  1. Any staff identity (admin, super admin, editor) for this person wins on every sign-in page,
 *     so an admin never lands on a new, unpromoted identity and bounces through author and subscriber.
 *  2. The identity for the page the person is using.
 *  3. The main account for the email.
 * Nothing is revealed about a password. Only the email address to try is returned.
 */
import { getSql } from "@/lib/db";
import { normalizeHumanEmail, toServiceAuthEmail, SERVICE_KEYS } from "./service-identity";

const STAFF = ["admin", "super_admin", "editor"];

export async function resolveLoginEmail(humanRaw: string, kind: string): Promise<string> {
  const human = normalizeHumanEmail(humanRaw);
  const scoped = toServiceAuthEmail(kind, human);
  // Every identity this person could have: the main account plus one per known page type.
  const kinds = [...new Set(["admin", kind, ...Object.keys(SERVICE_KEYS)])];
  const identities = kinds.map((k) => toServiceAuthEmail(k, human).toLowerCase());
  const candidates = [...new Set([...identities, human.toLowerCase()])];

  const sql = await getSql();
  const rows: any[] = await sql`
    select u.email as email, lower(u.email) as key, coalesce(p.role, '') as role
    from "user" u left join profiles p on p.user_id = u.id
    where lower(u.email) = any(${candidates}::text[])
  `;
  const byKey = new Map(rows.map((r) => [String(r.key), { email: String(r.email), role: String(r.role).toLowerCase() }]));

  const staff = rows.find((r) => STAFF.includes(String(r.role).toLowerCase()));
  if (staff) return String(staff.email);
  if (byKey.has(scoped.toLowerCase())) return byKey.get(scoped.toLowerCase())!.email;
  if (byKey.has(human.toLowerCase())) return byKey.get(human.toLowerCase())!.email;
  return scoped;
}
