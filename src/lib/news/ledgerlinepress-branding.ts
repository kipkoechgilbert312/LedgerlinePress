/**
 * Unified outbound brand for email + in-app notifications.
 * All user-facing messages should appear as from LedgerlinePress.
 */
export const BRAND_NAME = "LedgerlinePress";
export const BRAND_FROM_NAME = "LedgerlinePress";
export const BRAND_TAGLINE = "From LedgerlinePress";

export function brandEmailFrom(address: string): string {
  const email = (address || "").trim() || "noreply@ledgerlinepress.com";
  return `"${BRAND_FROM_NAME}" <${email}>`;
}

export function brandSubject(subject: string): string {
  const s = (subject || "").trim();
  if (!s) return BRAND_NAME;
  if (/ledgerlinepress/i.test(s)) return s;
  // Avoid double-prefix if already branded
  if (/^ledgerline\b/i.test(s)) return s.replace(/^ledgerline\b/i, BRAND_NAME);
  return `${BRAND_NAME}: ${s}`;
}

export function brandBody(body: string): string {
  const b = (body || "").trimEnd();
  if (/ledgerlinepress/i.test(b) && /from ledgerlinepress/i.test(b)) return b;
  return `${b}\n\n— ${BRAND_TAGLINE}\n`;
}

export function brandNotificationTitle(title: string): string {
  const t = (title || "").trim();
  if (!t) return BRAND_NAME;
  if (/ledgerlinepress/i.test(t)) return t;
  return t;
}

export function brandNotificationBody(body: string): string {
  const b = (body || "").trim();
  if (!b) return BRAND_TAGLINE;
  if (/ledgerlinepress/i.test(b)) return b;
  return `${b}\n\n${BRAND_TAGLINE}`;
}
