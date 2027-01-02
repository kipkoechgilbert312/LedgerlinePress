const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sends one test message with the chosen provider and saved settings and reports the real outcome.
 * Unlike the sign-up emails, failures are returned to the admin, not logged and ignored.
 */
export async function sendTestEmailTo(to: string): Promise<{ ok: true; message: string }> {
  const recipient = String(to || "").trim();
  if (!EMAIL.test(recipient)) throw new Error("Enter a valid email address for the test.");

  const { sendMail } = await import("@/lib/email/mailer.server");
  try {
    const { provider } = await sendMail({
      to: recipient,
      subject: "LedgerlinePress test email",
      text: "This is a test message. Your email settings are working.",
    });
    return { ok: true, message: `Test email accepted by ${provider === "resend" ? "Resend" : "SMTP"} for ${recipient}. Check the inbox and spam folder. If this is not your preferred provider, see Recent emails for the reason.` };
  } catch (err) {
    throw new Error(`Email test failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}
