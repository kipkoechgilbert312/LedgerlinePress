import { getSql } from "@/lib/db";

export type AdAccess = {
  email: string;
  contactPerson: string;
  businessName: string;
  emailVerified: boolean;
  adminApproved: boolean;
  suspended: boolean;
  eligible: boolean;
  feeCents: number;
  feeDue: boolean;
  active: boolean;
  stage: "active" | "suspended" | "awaiting_verification" | "awaiting_payment";
  message: string;
};

/**
 * Whether an advertiser account can create campaigns and pay for them.
 * Active when: not suspended, AND (email verified OR admin-approved), AND
 * any activation fee the admin set has been paid.
 */
export async function adAccountStatus(userId: string): Promise<AdAccess> {
  const { ensureAdvertiserSchema } = await import("./advertiser-schema");
  await ensureAdvertiserSchema();
  const sql = await getSql();
  const p: any = (await sql`
    select business_name, contact_person, verified, suspended, activation_fee_cents, activation_paid_at
    from advertiser_profiles where user_id = ${userId}`)[0] || {};
  const { readEmailStatus } = await import("./email-status.server");
  const email = await readEmailStatus(userId);

  const suspended = Boolean(p.suspended);
  const adminApproved = Boolean(p.verified);
  const emailVerified = Boolean(email.verified);
  const eligible = adminApproved || emailVerified;
  const feeCents = Number(p.activation_fee_cents || 0);
  const feeDue = feeCents > 0 && !p.activation_paid_at;
  const active = !suspended && eligible && !feeDue;

  const stage: AdAccess["stage"] = suspended
    ? "suspended"
    : !eligible
      ? "awaiting_verification"
      : feeDue
        ? "awaiting_payment"
        : "active";

  const message =
    stage === "suspended"
      ? "Your advertiser account is suspended."
      : stage === "awaiting_verification"
        ? "Verify your email address or wait for admin approval before creating a campaign."
        : stage === "awaiting_payment"
          ? `Pay the activation fee of KSh ${(feeCents / 100).toLocaleString("en-KE")} to activate your account.`
          : "";

  return {
    email: String(email.email || ""),
    contactPerson: String(p.contact_person || ""),
    businessName: String(p.business_name || ""),
    emailVerified,
    adminApproved,
    suspended,
    eligible,
    feeCents,
    feeDue,
    active,
    stage,
    message,
  };
}
