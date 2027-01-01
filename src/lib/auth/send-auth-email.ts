import { fillTemplate } from "./email-templates";
import { deliverableAddress } from "./service-identity";
import { brandSubject, brandBody } from "@/lib/news/ledgerlinepress-branding";
/**
 * Send auth-related email (password reset, verification) via Admin SMTP settings.
 * Falls back to console log when SMTP is not configured so local/dev still works.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export async function sendAuthEmail(opts: {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  template?: { key: string; vars: Record<string, string> };
}): Promise<boolean> {
  const recipient = deliverableAddress(opts.to);
  if (!recipient) return false;
  const plainText =
    opts.text ||
    (opts.html ? opts.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "") ||
    opts.subject;
  try {
    const sql = await getSql();
    const rows = await sql`
      select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    const host = text(r.smtp_host);
    const fromEmail = text(r.smtp_from_email);
    if (!host || !fromEmail) {
      console.warn(
        "[auth-email] SMTP not configured (LedgerlinePress → Settings). Email not sent to",
        opts.to,
        "— subject:",
        opts.subject,
      );
      console.info("[auth-email] body:\n", plainText);
      return false;
    }
    // admin wording replaces the built-in subject and message
    let { subject, html } = opts;
    let body = plainText;
    if (opts.template) {
      const saved = JSON.parse(String((await sql`select data from auth_screen where id = 3`.catch(() => []))[0]?.data || "{}"));
      const custom = saved[`${opts.template.key}.subject`];
      const text = saved[`${opts.template.key}.text`];
      if (custom) subject = fillTemplate(custom, opts.template.vars);
      if (text) { body = fillTemplate(text, opts.template.vars); html = undefined; }
    }
    const nodemailer = await import("nodemailer").catch(() => null);
    if (!nodemailer) {
      console.error("[auth-email] nodemailer not available");
      return false;
    }
    const transport = nodemailer.createTransport({
      host,
      port: num(r.smtp_port) || 587,
      secure: flag(r.smtp_secure),
      auth: text(r.smtp_user)
        ? { user: text(r.smtp_user), pass: text(r.smtp_password) }
        : undefined,
    });
    await transport.sendMail({
      from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${fromEmail}>`,
      to: recipient,
      subject: brandSubject(subject),
      text: brandBody(body),
      html: html || undefined,
    });
    return true;
  } catch (e) {
    console.error("[auth-email]", e);
    return false;
  }
}
