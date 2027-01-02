import { getSql } from "@/lib/db";
import { renderMarkdownSafe } from "@/components/markdown-safe";

/**
 * Newsletter email delivery.
 * Provider is chosen in site settings: "smtp" (the SMTP settings already in the admin),
 * "resend" (RESEND_API_KEY) or "postmark" (POSTMARK_SERVER_TOKEN). Nothing is assumed to be connected.
 * Recipients come from the subscriber records, minus the unsubscribe list. Sending goes through a
 * queue with retries; the queue is worked by the admin button or the cron endpoint
 * /api/newsletter/process (header x-cron-secret = NEWSLETTER_CRON_SECRET).
 */

export type Audience = "all" | "premium";
export const PROVIDERS = ["smtp", "resend", "postmark"] as const;
const MAX_ATTEMPTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const siteUrl = () =>
  String(process.env.SITE_URL || process.env.VITE_SITE_URL || process.env.BETTER_AUTH_URL || "").replace(/\/$/, "");

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] || c);

/** Active recipients for an audience, minus everyone who unsubscribed. */
export async function audienceEmails(audience: Audience): Promise<string[]> {
  const sql = await getSql();
  const rows: any[] =
    audience === "premium"
      ? await sql`select distinct lower(u.email) as email from newsletter_subscriptions s
          join "user" u on u.id = s.user_id
          where s.status = 'active' and (s.ends_at is null or s.ends_at > now())`
      : await sql`select lower(email) as email from subscribers where status = 'active'`;
  const suppressedRows = (await sql`select email from newsletter_unsubscribes`) as any[];
  const suppressed = new Set(suppressedRows.map((r) => String(r.email)));
  return [...new Set(rows.map((r: any) => String(r.email || "").trim()))].filter((e) => EMAIL_RE.test(e) && !suppressed.has(e));
}

/** Builds the email for one issue: HTML with the sponsor links made absolute, plain text, and unsubscribe. */
export function buildIssueEmail(issue: { title: string; body_md: string }, unsubscribeUrl: string) {
  const base = siteUrl();
  const body = renderMarkdownSafe(issue.body_md || "").replace(/href="\//g, `href="${base}/`);
  const html = `<!doctype html><html><body style="margin:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" style="max-width:600px;background:#fff;border-radius:10px" cellpadding="0" cellspacing="0">
<tr><td style="padding:24px 28px">
<p style="margin:0 0 8px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6b7280">Ledgerline newsletter</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:1.3">${escapeHtml(issue.title)}</h1>
<div style="font-size:16px;line-height:1.6">${body}</div>
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280">
You are receiving this because you subscribed to the Ledgerline newsletter. <a href="${unsubscribeUrl}">Unsubscribe</a>
</td></tr></table></td></tr></table></body></html>`;
  const plain = (issue.body_md || "").replace(/[*_#>`]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const text = `${issue.title}\n\n${plain}\n\nUnsubscribe: ${unsubscribeUrl}`;
  return { subject: issue.title, html, text };
}

/** Queues one issue for an audience and starts sending. Refuses a second send to the same audience. */
export async function enqueueIssueEmail(issueId: string, audience: Audience, by: string) {
  if (!["all", "premium"].includes(audience)) throw new Error("Choose an audience.");
  const sql = await getSql();
  const issue = (await sql`select id, title from newsletter_issues where id = ${issueId}`)[0];
  if (!issue) throw new Error("Issue not found.");
  const previous = await sql`select id from newsletter_send_jobs where issue_id = ${issueId} and audience = ${audience} limit 1`;
  if (previous.length) throw new Error("This issue was already queued for this audience.");
  const emails = await audienceEmails(audience);
  if (!emails.length) throw new Error("No subscribers in this audience.");

  const jobId = crypto.randomUUID();
  await sql`insert into newsletter_send_jobs (id, issue_id, audience, total, created_by)
    values (${jobId}, ${issueId}, ${audience}, ${emails.length}, ${by})`;
  for (const email of emails) {
    await sql`insert into newsletter_deliveries (id, job_id, issue_id, email, token)
      values (${crypto.randomUUID()}, ${jobId}, ${issueId}, ${email}, ${crypto.randomUUID()})
      on conflict (issue_id, email) do nothing`;
  }
  await sql`update newsletter_issues set email_sent_at = coalesce(email_sent_at, now()) where id = ${issueId}`;
  return { jobId, queued: emails.length };
}

async function sendViaProvider(
  cfg: any,
  msg: { to: string; subject: string; html: string; text: string; unsubscribeUrl: string },
) {
  const from = cfg.smtp_from_email ? `${cfg.smtp_from_name || "Ledgerline"} <${cfg.smtp_from_email}>` : "";
  const headers = { "List-Unsubscribe": `<${msg.unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };

  if (cfg.provider === "resend") {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set on the server.");
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text, headers }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return;
  }

  if (cfg.provider === "postmark") {
    const token = process.env.POSTMARK_SERVER_TOKEN;
    if (!token) throw new Error("POSTMARK_SERVER_TOKEN is not set on the server.");
    const r = await fetch("https://api.postmarkapp.com/email", {
      method: "POST",
      headers: { "X-Postmark-Server-Token": token, Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        From: from,
        To: msg.to,
        Subject: msg.subject,
        HtmlBody: msg.html,
        TextBody: msg.text,
        MessageStream: "outbound",
        Headers: Object.entries(headers).map(([Name, Value]) => ({ Name, Value })),
      }),
    });
    if (!r.ok) throw new Error(`Postmark ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return;
  }

  // SMTP: the settings saved in the admin (site settings).
  if (!cfg.smtp_host || !cfg.smtp_from_email) throw new Error("SMTP is not configured in site settings.");
  const nodemailer = (await import("nodemailer")).default;
  const transport = nodemailer.createTransport({
    host: cfg.smtp_host,
    port: Number(cfg.smtp_port) || 587,
    secure: cfg.smtp_secure === true || cfg.smtp_secure === "t" || Number(cfg.smtp_port) === 465,
    auth: cfg.smtp_user ? { user: cfg.smtp_user, pass: cfg.smtp_password || "" } : undefined,
  });
  await transport.sendMail({ from, to: msg.to, subject: msg.subject, html: msg.html, text: msg.text, headers });
}

/** Sends due deliveries. Failed sends retry with a growing delay, up to a fixed number of attempts. */
export async function processEmailQueue(limit = 50) {
  const sql = await getSql();
  const claimed = (await sql`
    update newsletter_deliveries set status = 'sending', attempts = attempts + 1, claimed_at = now()
    where id in (
      select id from newsletter_deliveries
      where (status = 'queued' and next_attempt_at <= now())
         or (status = 'sending' and claimed_at < now() - interval '10 minutes')
      order by next_attempt_at
      limit ${limit}
      for update skip locked
    )
    returning id, job_id, issue_id, email, token, attempts`) as any[];
  if (!claimed.length) return { sent: 0, failed: 0 };

  const settings = (await sql`select newsletter_email_provider as provider, smtp_host, smtp_port, smtp_user, smtp_password,
      smtp_secure, smtp_from_email, smtp_from_name from site_settings where id = 1`)[0] || {};
  const cfg = { ...settings, provider: String(settings.provider || "smtp") };

  const issues = new Map<string, any>();
  for (const d of claimed) {
    if (!issues.has(d.issue_id)) {
      const row = (await sql`select title, body_md from newsletter_issues where id = ${d.issue_id}`)[0];
      issues.set(d.issue_id, row || { title: "Ledgerline newsletter", body_md: "" });
    }
  }

  let sent = 0;
  let failed = 0;
  for (const d of claimed) {
    const unsubscribeUrl = `${siteUrl()}/newsletter/unsubscribe?token=${d.token}`;
    const msg = { to: d.email, ...buildIssueEmail(issues.get(d.issue_id), unsubscribeUrl), unsubscribeUrl };
    try {
      await sendViaProvider(cfg, msg);
      await sql`update newsletter_deliveries set status = 'sent', sent_at = now(), last_error = '' where id = ${d.id}`;
      sent++;
    } catch (e) {
      const giveUp = Number(d.attempts) >= MAX_ATTEMPTS;
      await sql`update newsletter_deliveries set status = ${giveUp ? "failed" : "queued"},
        last_error = ${String((e as Error)?.message || e).slice(0, 300)},
        next_attempt_at = now() + (${Number(d.attempts)} * interval '5 minutes')
        where id = ${d.id}`;
      failed++;
    }
  }

  // Close jobs with nothing left to send.
  await sql`update newsletter_send_jobs j set status = 'done', finished_at = now(),
      sent = (select count(*) from newsletter_deliveries x where x.job_id = j.id and x.status = 'sent')::int,
      failed = (select count(*) from newsletter_deliveries x where x.job_id = j.id and x.status = 'failed')::int
    where j.status = 'queued'
      and not exists (select 1 from newsletter_deliveries x where x.job_id = j.id and x.status in ('queued', 'sending'))`;
  return { sent, failed };
}

/** Unsubscribe: suppresses the address everywhere and marks the subscriber record. */
export async function unsubscribeByToken(token: string) {
  const t = String(token || "").slice(0, 80);
  if (!t) return false;
  const sql = await getSql();
  const rows = await sql`select email from newsletter_deliveries where token = ${t} limit 1`;
  if (!rows[0]) return false;
  const email = String(rows[0].email).toLowerCase();
  await sql`insert into newsletter_unsubscribes (email) values (${email}) on conflict do nothing`;
  await sql`update subscribers set status = 'unsubscribed' where lower(email) = ${email}`;
  return true;
}
