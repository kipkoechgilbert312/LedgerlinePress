/** The one place that sends email. The admin chooses Resend or SMTP; every feature calls sendMail. */
import { getSql } from "@/lib/db";
import { oncePerInstance } from "@/lib/once";

export type Mail = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  fromName?: string;
  headers?: Record<string, string>;
  attachments?: { filename: string; content: string; contentType?: string }[];
};

export const ensureEmailTables = oncePerInstance(async () => {
  const sql = await getSql();
  await sql`alter table site_settings add column if not exists email_provider text not null default 'smtp'`;
  await sql`create table if not exists email_log (id text primary key, to_address text not null, subject text not null,
    provider text not null, status text not null, error text not null default '', provider_id text not null default '',
    created_at timestamptz not null default now())`;
});

export async function mailConfig() {
  await ensureEmailTables();
  const sql = await getSql();
  const r: any = (await sql`select email_provider, smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure,
    smtp_from_email, smtp_from_name from site_settings where id = 1`)[0] || {};
  const env = process.env;
  const host = String(r.smtp_host || env.SMTP_HOST || "").trim();
  // Saved settings win as a set; the SMTP_* variables apply only when no host is saved.
  const saved = Boolean(String(r.smtp_host || "").trim());
  const user = String((saved ? r.smtp_user : env.SMTP_USER) || "");
  const port = Number(saved ? r.smtp_port : env.SMTP_PORT) || 587;
  const preferred: "resend" | "smtp" = r.email_provider === "resend" ? "resend" : "smtp";
  // Use the admin's choice when it is set up; otherwise switch to the other one if that is.
  const configured = { resend: Boolean(env.RESEND_API_KEY), smtp: Boolean(host) };
  const other = preferred === "resend" ? "smtp" : "resend";
  const provider: "resend" | "smtp" = !configured[preferred] && configured[other] ? other : preferred;
  return {
    provider,
    preferred,
    resendKey: env.RESEND_API_KEY || "",
    host,
    port,
    user,
    pass: String((saved ? r.smtp_password : env.SMTP_PASS) || ""),
    secure: port === 465 || (saved && [true, "t", "true", 1].includes(r.smtp_secure)),
    fromEmail: String(r.smtp_from_email || env.SMTP_FROM || user).trim(),
    fromName: String(r.smtp_from_name || "LedgerlinePress").replace(/["<>\r\n]/g, ""),
  };
}

type Config = Awaited<ReturnType<typeof mailConfig>>;

const ready = (c: Config) => Boolean(c.fromEmail && (c.provider === "resend" ? c.resendKey : c.host));

/** True when the chosen provider has what it needs to send. */
export async function mailReady(): Promise<boolean> {
  return ready(await mailConfig());
}

async function viaResend(c: Config, m: Mail, from: string): Promise<string> {
  // The same key on every attempt stops a retry from delivering twice.
  const key = crypto.randomUUID();
  const body = JSON.stringify({
    from,
    to: [m.to],
    subject: m.subject,
    text: m.text,
    html: m.html,
    headers: m.headers,
    attachments: m.attachments?.map((a) => ({
      filename: a.filename,
      content: Buffer.from(a.content).toString("base64"),
      content_type: a.contentType,
    })),
  });
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${c.resendKey}`, "Content-Type": "application/json", "Idempotency-Key": key },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return String(((await res.json()) as { id?: string }).id || "");
    if (attempt === 3 || (res.status !== 429 && res.status < 500)) {
      throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
    await new Promise((done) => setTimeout(done, attempt * 1000));
  }
}

async function viaSmtp(c: Config, m: Mail, from: string): Promise<string> {
  const nodemailer = (await import("nodemailer")).default;
  const transport = nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.secure,
    auth: c.user ? { user: c.user, pass: c.pass } : undefined,
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  try {
    const info = await transport.sendMail({ from, to: m.to, subject: m.subject, text: m.text, html: m.html, headers: m.headers, attachments: m.attachments });
    return String(info.messageId || "");
  } finally {
    transport.close();
  }
}

/**
 * Sends with the chosen provider, then with the other configured one if that fails.
 * Records every attempt and throws when neither accepts the message.
 */
export async function sendMail(m: Mail) {
  const c = await mailConfig();
  const from = `"${(m.fromName || c.fromName).replace(/["<>\r\n]/g, "")}" <${c.fromEmail}>`;
  const log = async (provider: string, status: string, error: string, id: string) => {
    const sql = await getSql();
    // A logging problem must never turn a delivered email into a failure.
    await sql`insert into email_log (id, to_address, subject, provider, status, error, provider_id)
      values (${crypto.randomUUID()}, ${m.to.slice(0, 200)}, ${m.subject.slice(0, 200)}, ${provider}, ${status}, ${error.slice(0, 300)}, ${id})`.catch(() => null);
  };
  const backup = c.provider === "resend" ? ("smtp" as const) : ("resend" as const);
  const order = [c.provider, backup].filter((provider) => ready({ ...c, provider }));
  if (!order.length) {
    const error = "Email is not configured: add a From email and a Resend key or SMTP host.";
    await log(c.provider, "failed", error, "");
    throw new Error(error);
  }
  const errors: string[] = [];
  for (const provider of order) {
    try {
      const id = await (provider === "resend" ? viaResend : viaSmtp)(c, m, from);
      await log(provider, "sent", "", id);
      return { provider, id };
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      errors.push(`${provider}: ${error}`);
      await log(provider, "failed", error, "");
    }
  }
  throw new Error(errors.join(" | "));
}
