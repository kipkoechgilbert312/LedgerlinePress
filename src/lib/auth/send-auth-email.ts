import { createServerOnlyFn } from "@tanstack/react-start";
import { fillTemplate } from "./email-templates";
import { deliverableAddress } from "./service-identity";
import { brandSubject, brandBody } from "@/lib/news/ledgerlinepress-branding";
/**
 * Send auth-related email (password reset, verification) with the provider the admin chose.
 * Falls back to a console log when email is not configured so local/dev still works.
 */
import { getSql } from "@/lib/db";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
async function sendAuthEmailImpl(opts: {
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
    const { mailReady, sendMail } = await import("@/lib/email/mailer.server");
    if (!(await mailReady())) {
      // The body holds a sign-in link, so it is logged only outside production.
      console.warn("[auth-email] email not configured; not sent:", opts.subject);
      if (process.env.NODE_ENV !== "production") console.info("[auth-email] body:\n", plainText);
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
    await sendMail({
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

export const sendAuthEmail = createServerOnlyFn(sendAuthEmailImpl);
