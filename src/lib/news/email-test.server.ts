import { getSql } from "@/lib/db";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sends one test message with the SAVED SMTP settings and reports the real outcome.
 * Unlike the sign-up emails, failures are returned to the admin, not logged and ignored.
 */
export async function sendTestEmailTo(to: string): Promise<{ ok: true; message: string }> {
  const recipient = String(to || "").trim();
  if (!EMAIL.test(recipient)) throw new Error("Enter a valid email address for the test.");

  const sql = await getSql();
  const rows = await sql`
    select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
    from site_settings where id = 1`;
  const r: any = rows[0] || {};
  const host = String(r.smtp_host || "").trim();
  const fromEmail = String(r.smtp_from_email || "").trim();
  if (!host) throw new Error("Add the SMTP host and save settings before testing.");
  if (!fromEmail) throw new Error("Add the From email and save settings before testing.");

  const port = Number(r.smtp_port) || 587;
  const secure = r.smtp_secure === true || r.smtp_secure === "t" || r.smtp_secure === "true" || r.smtp_secure === 1;
  const user = String(r.smtp_user || "").trim();

  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user ? { user, pass: String(r.smtp_password || "") } : undefined,
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  try {
    await transport.verify();
    await transport.sendMail({
      from: `"${String(r.smtp_from_name || "LedgerlinePress")}" <${fromEmail}>`,
      to: recipient,
      subject: "LedgerlinePress test email",
      text: "This is a test message. Your SMTP settings are working.",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`SMTP test failed: ${msg}`);
  } finally {
    transport.close();
  }
  return { ok: true, message: `Test email sent to ${recipient}. Check the inbox and spam folder.` };
}
