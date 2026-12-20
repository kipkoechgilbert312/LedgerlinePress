import { getSql } from "@/lib/db";
import type { ProgrammeSettings, AttributionModel, ApprovalMode } from "./types";
import { flag, num, text } from "./utils";

const DEFAULTS: ProgrammeSettings = {
  enabled: false,
  approvalMode: "manual",
  attributionWindowDays: 30,
  attributionModel: "first_touch",
  holdPeriodDays: 7,
  withdrawalMinCents: 50000,
  currency: "KES",
  termsVersion: "1.0",
  selfReferralBlocked: true,
  recentAccountDays: 7,
  newsBudgetCentsMonthly: 5_000_000,
  paymentProvider: "manual_mpesa",
};

export async function getProgrammeSettings(): Promise<ProgrammeSettings> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select
        affiliate_network_enabled,
        affiliate_approval_mode,
        affiliate_attribution_window_days,
        affiliate_attribution_model,
        affiliate_hold_period_days,
        affiliate_withdrawal_min_cents,
        affiliate_currency,
        affiliate_terms_version,
        affiliate_self_referral_blocked,
        affiliate_recent_account_days,
        affiliate_news_budget_cents_monthly,
        affiliate_payment_provider
      from site_settings limit 1
    `;
    const r = rows[0] as Record<string, unknown> | undefined;
    if (!r) return { ...DEFAULTS };
    return {
      enabled: flag(r.affiliate_network_enabled),
      approvalMode: (text(r.affiliate_approval_mode) || "manual") as ApprovalMode,
      attributionWindowDays: num(r.affiliate_attribution_window_days) || 30,
      attributionModel: (text(r.affiliate_attribution_model) || "first_touch") as AttributionModel,
      holdPeriodDays: num(r.affiliate_hold_period_days) || 7,
      withdrawalMinCents: num(r.affiliate_withdrawal_min_cents) || 50000,
      currency: text(r.affiliate_currency) || "KES",
      termsVersion: text(r.affiliate_terms_version) || "1.0",
      selfReferralBlocked: flag(r.affiliate_self_referral_blocked) !== false,
      recentAccountDays: num(r.affiliate_recent_account_days) || 7,
      newsBudgetCentsMonthly: num(r.affiliate_news_budget_cents_monthly) || 5_000_000,
      paymentProvider: text(r.affiliate_payment_provider) || "manual_mpesa",
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function updateProgrammeSettings(
  patch: Partial<ProgrammeSettings> & {
    mpesaConsumerKey?: string;
    mpesaConsumerSecret?: string;
    mpesaShortcode?: string;
    mpesaPasskey?: string;
    mpesaEnv?: string;
    paypalClientId?: string;
    paypalClientSecret?: string;
    bankInstructions?: string;
  },
  actorUserId: string,
): Promise<ProgrammeSettings> {
  const sql = await getSql();
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;

  const map: Record<string, string> = {
    enabled: "affiliate_network_enabled",
    approvalMode: "affiliate_approval_mode",
    attributionWindowDays: "affiliate_attribution_window_days",
    attributionModel: "affiliate_attribution_model",
    holdPeriodDays: "affiliate_hold_period_days",
    withdrawalMinCents: "affiliate_withdrawal_min_cents",
    currency: "affiliate_currency",
    termsVersion: "affiliate_terms_version",
    selfReferralBlocked: "affiliate_self_referral_blocked",
    recentAccountDays: "affiliate_recent_account_days",
    newsBudgetCentsMonthly: "affiliate_news_budget_cents_monthly",
    paymentProvider: "affiliate_payment_provider",
    mpesaConsumerKey: "affiliate_mpesa_consumer_key",
    mpesaConsumerSecret: "affiliate_mpesa_consumer_secret",
    mpesaShortcode: "affiliate_mpesa_shortcode",
    mpesaPasskey: "affiliate_mpesa_passkey",
    mpesaEnv: "affiliate_mpesa_env",
    paypalClientId: "affiliate_paypal_client_id",
    paypalClientSecret: "affiliate_paypal_client_secret",
    bankInstructions: "affiliate_bank_instructions",
  };

  for (const [k, col] of Object.entries(map)) {
    if ((patch as any)[k] !== undefined) {
      sets.push(`${col} = $${i++}`);
      vals.push((patch as any)[k]);
    }
  }

  if (sets.length) {
    await sql.query(
      `update site_settings set ${sets.join(", ")} where id = (select id from site_settings limit 1)`,
      vals,
    );
  }

  try {
    await sql`
      insert into affiliate_audit_log (id, actor_user_id, action, target_type, target_id, before_summary, after_summary)
      values (${crypto.randomUUID()}, ${actorUserId}, 'update_programme_settings', 'settings', 'programme', '', ${JSON.stringify(patch).slice(0, 2000)})
    `;
  } catch {
    /* table may not exist yet during first migrate */
  }
  return getProgrammeSettings();
}

export async function getPaymentSecrets(): Promise<{
  mpesaConsumerKey: string;
  mpesaConsumerSecret: string;
  mpesaShortcode: string;
  mpesaPasskey: string;
  mpesaEnv: string;
  paypalClientId: string;
  paypalClientSecret: string;
  bankInstructions: string;
}> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select
        affiliate_mpesa_consumer_key,
        affiliate_mpesa_consumer_secret,
        affiliate_mpesa_shortcode,
        affiliate_mpesa_passkey,
        affiliate_mpesa_env,
        affiliate_paypal_client_id,
        affiliate_paypal_client_secret,
        affiliate_bank_instructions
      from site_settings limit 1
    `;
    const r = (rows[0] || {}) as Record<string, unknown>;
    return {
      mpesaConsumerKey: text(r.affiliate_mpesa_consumer_key),
      mpesaConsumerSecret: text(r.affiliate_mpesa_consumer_secret),
      mpesaShortcode: text(r.affiliate_mpesa_shortcode),
      mpesaPasskey: text(r.affiliate_mpesa_passkey),
      mpesaEnv: text(r.affiliate_mpesa_env) || "sandbox",
      paypalClientId: text(r.affiliate_paypal_client_id),
      paypalClientSecret: text(r.affiliate_paypal_client_secret),
      bankInstructions: text(r.affiliate_bank_instructions),
    };
  } catch {
    return {
      mpesaConsumerKey: "",
      mpesaConsumerSecret: "",
      mpesaShortcode: "",
      mpesaPasskey: "",
      mpesaEnv: "sandbox",
      paypalClientId: "",
      paypalClientSecret: "",
      bankInstructions: "",
    };
  }
}
