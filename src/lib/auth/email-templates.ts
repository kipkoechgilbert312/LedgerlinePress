/** System emails the admin can reword. {words} in braces are filled in when the email is sent. */
export const EMAIL_TEMPLATES = [
  { key: "verify", label: "Email verification", vars: "{link}" },
  { key: "reset", label: "Password reset", vars: "{name} {link}" },
  { key: "support_reply", label: "Support reply", vars: "{ticket}" },
  { key: "refund_sent", label: "Refund sent", vars: "{reference}" },
  { key: "refund_declined", label: "Refund declined", vars: "{note}" },
] as const;
export const fillTemplate = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all);
