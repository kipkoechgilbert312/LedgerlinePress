import { createServerOnlyFn } from "@tanstack/react-start";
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
async function adAccountStatusImpl(userId: string): Promise<AdAccess> {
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
  // An amount set for this advertiser overrides the site-wide deposit. 0 for both means none.
  const site: any = (await sql`select advertiser_deposit_cents as c from site_settings where id = 1`)[0];
  const feeCents = Number(p.activation_fee_cents || 0) || Number(site?.c || 0);
  const feeDue = feeCents > 0 && !p.activation_paid_at;
  const active = !suspended && eligible && !feeDue;

  // The payment is recorded on the profile row, so it must exist before anyone pays.
  if (feeDue) await sql`insert into advertiser_profiles (user_id, business_name) values (${userId}, '') on conflict (user_id) do nothing`;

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
          ? `Pay the activation deposit of KSh ${(feeCents / 100).toLocaleString("en-KE")} to activate your account.`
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

export const adAccountStatus = createServerOnlyFn(adAccountStatusImpl);
