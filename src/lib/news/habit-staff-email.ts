/** Optional SMTP invite for new staff — uses Admin SMTP settings when present. */
export async function sendStaffInviteEmail(input: {
  to: string;
  title: string;
  tabs: string[];
  tempPassword?: string;
  siteUrl: string;
}) {
  try {
    const nodemailer = await import("nodemailer");
    const host = process.env.SMTP_HOST || "";
    const user = process.env.SMTP_USER || "";
    const pass = process.env.SMTP_PASS || "";
    if (!host || !user) {
      console.info("[staff-invite] SMTP not configured; skip email to", input.to);
      return { sent: false };
    }
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user, pass },
    });
    const loginUrl = `${input.siteUrl.replace(/\/$/, "")}/login`;
    const body = [
      `You have been assigned a staff role: ${input.title}`,
      ``,
      `Desk tabs: ${(input.tabs || []).join(", ") || "default"}`,
      `Sign in: ${loginUrl}`,
      input.tempPassword ? `Temporary password: ${input.tempPassword}` : "Use your existing password.",
      ``,
      `Please change your password after first login.\n\n— From LedgerlinePress`,
    ].join("\n");
    await transporter.sendMail({
      from: `"LedgerlinePress" <${process.env.SMTP_FROM || user}>`,
      to: input.to,
      subject: `LedgerlinePress staff access — ${input.title}`,
      text: body,
    });
    return { sent: true };
  } catch (e) {
    console.error("[staff-invite]", e);
    return { sent: false };
  }
}
