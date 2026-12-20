/**
 * In-app message box is restricted to desk roles and promoted contributors.
 * Regular readers / subscribers use Contact, Help, Support, and email only.
 */
export const MESSAGING_ROLES = [
  "super_admin",
  "admin",
  "editor",
  "author",
  "columnist",
  "specialist",
  "career_adviser",
  "football_analyst",
  "support",
  "accountant",
  "marketer",
  "technical",
  "community_reporter",
] as const;

export type MessagingRole = (typeof MESSAGING_ROLES)[number];

export function canUseInAppMessaging(role: string | null | undefined): boolean {
  const r = String(role || "").toLowerCase().trim();
  if (!r) return false;
  if (r === "subscriber" || r === "reader" || r === "member" || r === "user") return false;
  return (MESSAGING_ROLES as readonly string[]).includes(r);
}

export const PUBLIC_CONTACT_HINT =
  "To reach Ledgerline, use the Contact form, Help & Support, or email. In-app messaging is limited to staff and promoted contributors.";
