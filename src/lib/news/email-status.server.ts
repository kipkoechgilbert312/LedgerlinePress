import { getSql } from "@/lib/db";

/** Verification is enforced only when the admin requires it AND SMTP can actually send the link. */
export async function readEmailStatus(userId: string) {
  const sql = await getSql();
  const u = (await sql`select email, "emailVerified" as ok from "user" where id = ${userId}`)[0];
  const s = (await sql`select require_email_verification as req, smtp_host, smtp_from_email from site_settings where id = 1`)[0];
  const yes = (v: unknown) => v === true || v === "t" || v === 1 || v === "true";
  const verified = yes(u?.ok);
  return {
    email: String(u?.email || ""),
    verified,
    blocked: !verified && yes(s?.req) && Boolean(s?.smtp_host && s?.smtp_from_email),
  };
}
