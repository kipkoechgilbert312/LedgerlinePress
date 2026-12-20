/**
 * Admin: earnings switches, withdrawal frequency, master ads.
 * Users: set payment / account details; request withdraw with frequency limits.
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";
// platform-first: see platform-payments.server;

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
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

const STAFF = new Set(["admin", "super_admin", "editor", "accountant", "support"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export type EarningsWithdrawAdsSettings = {
  earningsEnabled: boolean;
  earningsSocialEnabled: boolean;
  earningsLiveEnabled: boolean;
  earningsReaderEnabled: boolean;
  earningsDelayHours: number;
  withdrawalsEnabled: boolean;
  withdrawFrequency: "daily" | "weekly" | "monthly" | "once";
  withdrawCooldownHours: number;
  withdrawMinCents: number;
  withdrawMaxCents: number;
  withdrawRequirePaymentDetails: boolean;
  withdrawAutoApproveUnderCents: number;
  adsMasterEnabled: boolean;
  adsHomeEnabled: boolean;
  adsArticleEnabled: boolean;
  adsRailEnabled: boolean;
  adsSocialEnabled: boolean;
  adsJobsEnabled: boolean;
  adsOpenFeedEnabled: boolean;
  adsLiveEnabled: boolean;
};

export async function getEarningsWithdrawAdsSettings(): Promise<EarningsWithdrawAdsSettings> {
  try {
    const rows = await q(
      `select
         coalesce(earnings_enabled, true) as earnings_enabled,
         coalesce(earnings_social_enabled, true) as earnings_social_enabled,
         coalesce(earnings_live_enabled, true) as earnings_live_enabled,
         coalesce(earnings_reader_enabled, true) as earnings_reader_enabled,
         coalesce(earnings_delay_hours, 24) as earnings_delay_hours,
         coalesce(withdrawals_enabled, true) as withdrawals_enabled,
         coalesce(withdraw_frequency, 'weekly') as withdraw_frequency,
         coalesce(withdraw_cooldown_hours, 24) as withdraw_cooldown_hours,
         coalesce(withdraw_min_cents, social_min_withdraw_cents, 50000) as withdraw_min_cents,
         coalesce(withdraw_max_cents, 5000000) as withdraw_max_cents,
         coalesce(withdraw_require_payment_details, true) as withdraw_require_payment_details,
         coalesce(withdraw_auto_approve_under_cents, 0) as withdraw_auto_approve_under_cents,
         coalesce(ads_master_enabled, ads_enabled, true) as ads_master_enabled,
         coalesce(ads_home_enabled, true) as ads_home_enabled,
         coalesce(ads_article_enabled, true) as ads_article_enabled,
         coalesce(ads_rail_enabled, true) as ads_rail_enabled,
         coalesce(ads_social_enabled, social_ads_enabled, true) as ads_social_enabled,
         coalesce(ads_jobs_enabled, jobs_ads_enabled, true) as ads_jobs_enabled,
         coalesce(ads_open_feed_enabled, true) as ads_open_feed_enabled,
         coalesce(ads_live_enabled, true) as ads_live_enabled
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    const freq = text(r.withdraw_frequency);
    return {
      earningsEnabled: r.earnings_enabled == null ? true : flag(r.earnings_enabled),
      earningsSocialEnabled: r.earnings_social_enabled == null ? true : flag(r.earnings_social_enabled),
      earningsLiveEnabled: r.earnings_live_enabled == null ? true : flag(r.earnings_live_enabled),
      earningsReaderEnabled: r.earnings_reader_enabled == null ? true : flag(r.earnings_reader_enabled),
      earningsDelayHours: Math.max(0, num(r.earnings_delay_hours) || 24),
      withdrawalsEnabled: r.withdrawals_enabled == null ? true : flag(r.withdrawals_enabled),
      withdrawFrequency:
        freq === "daily" || freq === "monthly" || freq === "once" ? freq : "weekly",
      withdrawCooldownHours: Math.max(0, num(r.withdraw_cooldown_hours) || 24),
      withdrawMinCents: Math.max(0, num(r.withdraw_min_cents) || 50000),
      withdrawMaxCents: Math.max(0, num(r.withdraw_max_cents) || 5_000_000),
      withdrawRequirePaymentDetails:
        r.withdraw_require_payment_details == null ? true : flag(r.withdraw_require_payment_details),
      withdrawAutoApproveUnderCents: Math.max(0, num(r.withdraw_auto_approve_under_cents)),
      adsMasterEnabled: r.ads_master_enabled == null ? true : flag(r.ads_master_enabled),
      adsHomeEnabled: r.ads_home_enabled == null ? true : flag(r.ads_home_enabled),
      adsArticleEnabled: r.ads_article_enabled == null ? true : flag(r.ads_article_enabled),
      adsRailEnabled: r.ads_rail_enabled == null ? true : flag(r.ads_rail_enabled),
      adsSocialEnabled: r.ads_social_enabled == null ? true : flag(r.ads_social_enabled),
      adsJobsEnabled: r.ads_jobs_enabled == null ? true : flag(r.ads_jobs_enabled),
      adsOpenFeedEnabled: r.ads_open_feed_enabled == null ? true : flag(r.ads_open_feed_enabled),
      adsLiveEnabled: r.ads_live_enabled == null ? true : flag(r.ads_live_enabled),
    };
  } catch {
    return {
      earningsEnabled: true,
      earningsSocialEnabled: true,
      earningsLiveEnabled: true,
      earningsReaderEnabled: true,
      earningsDelayHours: 24,
      withdrawalsEnabled: true,
      withdrawFrequency: "weekly",
      withdrawCooldownHours: 24,
      withdrawMinCents: 50000,
      withdrawMaxCents: 5_000_000,
      withdrawRequirePaymentDetails: true,
      withdrawAutoApproveUnderCents: 0,
      adsMasterEnabled: true,
      adsHomeEnabled: true,
      adsArticleEnabled: true,
      adsRailEnabled: true,
      adsSocialEnabled: true,
      adsJobsEnabled: true,
      adsOpenFeedEnabled: true,
      adsLiveEnabled: true,
    };
  }
}

export const adminGetEarningsAdsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    return getEarningsWithdrawAdsSettings();
  });

export const adminSetEarningsAdsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Partial<EarningsWithdrawAdsSettings> & { enableAllAds?: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));

    // One-click enable all ads
    if (data.enableAllAds) {
      await q(
        `update site_settings set
           ads_master_enabled = true,
           ads_enabled = true,
           ads_home_enabled = true,
           ads_article_enabled = true,
           ads_rail_enabled = true,
           ads_social_enabled = true,
           social_ads_enabled = true,
           ads_jobs_enabled = true,
           jobs_ads_enabled = true,
           ads_open_feed_enabled = true,
           ads_live_enabled = true
         where id = 1`,
      );
      return getEarningsWithdrawAdsSettings();
    }

    const freq = text(data.withdrawFrequency);
    const safeFreq =
      freq === "daily" || freq === "weekly" || freq === "monthly" || freq === "once" ? freq : null;

    await q(
      `update site_settings set
         earnings_enabled = coalesce($1, earnings_enabled),
         earnings_social_enabled = coalesce($2, earnings_social_enabled),
         earnings_live_enabled = coalesce($3, earnings_live_enabled),
         earnings_reader_enabled = coalesce($4, earnings_reader_enabled),
         earnings_delay_hours = coalesce($5, earnings_delay_hours),
         withdrawals_enabled = coalesce($6, withdrawals_enabled),
         withdraw_frequency = coalesce($7, withdraw_frequency),
         withdraw_cooldown_hours = coalesce($8, withdraw_cooldown_hours),
         withdraw_min_cents = coalesce($9, withdraw_min_cents),
         withdraw_max_cents = coalesce($10, withdraw_max_cents),
         withdraw_require_payment_details = coalesce($11, withdraw_require_payment_details),
         withdraw_auto_approve_under_cents = coalesce($12, withdraw_auto_approve_under_cents),
         ads_master_enabled = coalesce($13, ads_master_enabled),
         ads_enabled = coalesce($13, ads_enabled),
         ads_home_enabled = coalesce($14, ads_home_enabled),
         ads_article_enabled = coalesce($15, ads_article_enabled),
         ads_rail_enabled = coalesce($16, ads_rail_enabled),
         ads_social_enabled = coalesce($17, ads_social_enabled),
         social_ads_enabled = coalesce($17, social_ads_enabled),
         ads_jobs_enabled = coalesce($18, ads_jobs_enabled),
         jobs_ads_enabled = coalesce($18, jobs_ads_enabled),
         ads_open_feed_enabled = coalesce($19, ads_open_feed_enabled),
         ads_live_enabled = coalesce($20, ads_live_enabled)
       where id = 1`,
      [
        data.earningsEnabled ?? null,
        data.earningsSocialEnabled ?? null,
        data.earningsLiveEnabled ?? null,
        data.earningsReaderEnabled ?? null,
        data.earningsDelayHours != null ? Math.max(0, num(data.earningsDelayHours)) : null,
        data.withdrawalsEnabled ?? null,
        safeFreq,
        data.withdrawCooldownHours != null ? Math.max(0, num(data.withdrawCooldownHours)) : null,
        data.withdrawMinCents != null ? Math.max(0, num(data.withdrawMinCents)) : null,
        data.withdrawMaxCents != null ? Math.max(0, num(data.withdrawMaxCents)) : null,
        data.withdrawRequirePaymentDetails ?? null,
        data.withdrawAutoApproveUnderCents != null
          ? Math.max(0, num(data.withdrawAutoApproveUnderCents))
          : null,
        data.adsMasterEnabled ?? null,
        data.adsHomeEnabled ?? null,
        data.adsArticleEnabled ?? null,
        data.adsRailEnabled ?? null,
        data.adsSocialEnabled ?? null,
        data.adsJobsEnabled ?? null,
        data.adsOpenFeedEnabled ?? null,
        data.adsLiveEnabled ?? null,
      ],
    );
    // Mirror social min withdraw for legacy UI
    if (data.withdrawMinCents != null) {
      await q(`update site_settings set social_min_withdraw_cents = $1 where id = 1`, [
        Math.max(0, num(data.withdrawMinCents)),
      ]).catch(() => null);
    }
    return getEarningsWithdrawAdsSettings();
  });

export const adminSetUserEarningsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; disabled: boolean }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update profiles set earnings_disabled = $2 where user_id = $1 or id = $1`,
      [text(data.userId), !!data.disabled],
    );
    return { ok: true, disabled: !!data.disabled };
  });

// ── User payment account details ─────────────────────────────────

export type PaymentProfile = {
  method: string;
  accountName: string;
  phone: string;
  bankName: string;
  bankAccount: string;
  extra: string;
  details: string;
  updatedAt: string;
};

export const getMyPaymentProfileFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = requireUser(context);
    const rows = await q(
      `select payment_method, payment_details, payment_account_name, payment_phone,
              payment_bank_name, payment_bank_account, payment_extra, payment_updated_at,
              coalesce(earnings_disabled, false) as earnings_disabled,
              last_withdraw_at, coalesce(withdraw_count, 0) as withdraw_count
       from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    const r = rows[0] || {};
    const settings = await getEarningsWithdrawAdsSettings();
    return {
      profile: {
        method: text(r.payment_method),
        accountName: text(r.payment_account_name),
        phone: text(r.payment_phone),
        bankName: text(r.payment_bank_name),
        bankAccount: text(r.payment_bank_account),
        extra: text(r.payment_extra),
        details: text(r.payment_details),
        updatedAt: text(r.payment_updated_at),
      } satisfies PaymentProfile,
      earningsDisabled: flag(r.earnings_disabled),
      lastWithdrawAt: text(r.last_withdraw_at),
      withdrawCount: num(r.withdraw_count),
      policy: {
        withdrawalsEnabled: settings.withdrawalsEnabled,
        frequency: settings.withdrawFrequency,
        cooldownHours: settings.withdrawCooldownHours,
        minCents: settings.withdrawMinCents,
        maxCents: settings.withdrawMaxCents,
        requirePaymentDetails: settings.withdrawRequirePaymentDetails,
      },
    };
  });

export const saveMyPaymentProfileFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      method?: string;
      accountName?: string;
      phone?: string;
      bankName?: string;
      bankAccount?: string;
      extra?: string;
      details?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const method = text(data.method).toLowerCase().slice(0, 30);
    const allowed = new Set(["", "mpesa", "airtel", "bank", "paypal", "usdt", "other"]);
    if (method && !allowed.has(method)) throw new Error("Unsupported payment method.");

    const accountName = text(data.accountName).slice(0, 120);
    const phone = text(data.phone).replace(/[^\d+]/g, "").slice(0, 20);
    const bankName = text(data.bankName).slice(0, 80);
    const bankAccount = text(data.bankAccount).slice(0, 40);
    const extra = text(data.extra).slice(0, 300);
    // Build legacy details blob for older payout batch jobs
    const details =
      text(data.details).slice(0, 500) ||
      [method, accountName, phone, bankName, bankAccount, extra].filter(Boolean).join(" | ").slice(0, 500);

    await q(
      `update profiles set
         payment_method = $2,
         payment_account_name = $3,
         payment_phone = $4,
         payment_bank_name = $5,
         payment_bank_account = $6,
         payment_extra = $7,
         payment_details = $8,
         payment_updated_at = now(),
         withdraw_method = coalesce(nullif($2,''), withdraw_method),
         withdraw_phone = coalesce(nullif($4,''), withdraw_phone),
         withdraw_bank_name = coalesce(nullif($5,''), withdraw_bank_name),
         withdraw_bank_account = coalesce(nullif($6,''), withdraw_bank_account)
       where user_id = $1 or id = $1`,
      [userId, method, accountName, phone, bankName, bankAccount, extra, details],
    );
    // sync withdraw destination after payment profile
    try {
      const { saveMyWithdrawDestinationFn } = await import("./platform-payments.server");
      await saveMyWithdrawDestinationFn({
        data: {
          method: method === "mpesa" ? "mpesa_phone" : method || "mpesa_phone",
          phone: phone || undefined,
          bankName: bankName || undefined,
          bankAccount: bankAccount || undefined,
        },
        context,
      } as any);
    } catch { /* */ }
    return { ok: true, note: "Saved as withdraw destination only. Not shown to other users for direct payment."  };
  });

function nextWithdrawAllowed(
  frequency: string,
  lastAt: string | null | undefined,
  withdrawCount: number,
  cooldownHours: number,
): { ok: boolean; message?: string; nextAt?: string } {
  if (frequency === "once" && withdrawCount >= 1) {
    return { ok: false, message: "Only one withdrawal is allowed. Contact support if you need another." };
  }
  if (!lastAt) return { ok: true };
  const last = new Date(lastAt).getTime();
  if (!Number.isFinite(last)) return { ok: true };
  const now = Date.now();
  let waitMs = 0;
  if (frequency === "daily") {
    waitMs = Math.max(cooldownHours, 24) * 3600_000;
  } else if (frequency === "weekly") {
    waitMs = 7 * 24 * 3600_000;
  } else if (frequency === "monthly") {
    waitMs = 30 * 24 * 3600_000;
  } else if (frequency === "once") {
    waitMs = Number.POSITIVE_INFINITY;
  } else {
    waitMs = Math.max(cooldownHours, 24) * 3600_000;
  }
  const next = last + waitMs;
  if (now < next) {
    return {
      ok: false,
      message: `Next withdrawal available after ${new Date(next).toISOString().slice(0, 16).replace("T", " ")} UTC (${frequency}).`,
      nextAt: new Date(next).toISOString(),
    };
  }
  return { ok: true };
}

export const requestWithdrawFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data, context }) => {
    // Prefer unified platform wallet withdraw (fees, cents, auto-disburse policy)
    try {
      const { requestWalletWithdrawFn } = await import("./platform-payments.server");
      return await requestWalletWithdrawFn({ data: { amountCents: Number(data.amountCents) }, context } as any);
    } catch (e: any) {
      if (e?.message && /minimum|maximum|disabled|destination|Insufficient/i.test(String(e.message))) throw e;
      // fall through to legacy path
    }

    const userId = requireUser(context);
    const settings = await getEarningsWithdrawAdsSettings();
    if (!settings.withdrawalsEnabled) throw new Error("Withdrawals are disabled by LedgerlinePress.");
    if (!settings.earningsEnabled) throw new Error("Earnings are disabled by LedgerlinePress.");

    const prof = await q(
      `select coalesce(earnings_disabled, false) as earnings_disabled,
              payment_method, payment_details, payment_phone, payment_account_name,
              payment_bank_name, payment_bank_account,
              last_withdraw_at, coalesce(withdraw_count, 0) as withdraw_count,
              coalesce(banned, false) as banned
       from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    const p = prof[0];
    if (!p) throw new Error("Profile not found.");
    if (flag(p.banned)) throw new Error("Account restricted.");
    if (flag(p.earnings_disabled)) throw new Error("Your earnings are disabled.");

    const gate = nextWithdrawAllowed(
      settings.withdrawFrequency,
      text(p.last_withdraw_at) || null,
      num(p.withdraw_count),
      settings.withdrawCooldownHours,
    );
    if (!gate.ok) throw new Error(gate.message || "Withdrawal not allowed yet.");

    if (settings.withdrawRequirePaymentDetails) {
      const has =
        text(p.payment_method) ||
        text(p.payment_phone) ||
        text(p.payment_bank_account) ||
        text(p.payment_details);
      if (!has) throw new Error("Set your payment details before withdrawing.");
    }

    const amount = Math.floor(num(data.amountCents));
    if (amount < settings.withdrawMinCents) {
      throw new Error(`Minimum withdrawal is ${settings.withdrawMinCents} cents.`);
    }
    if (amount > settings.withdrawMaxCents) {
      throw new Error(`Maximum withdrawal is ${settings.withdrawMaxCents} cents.`);
    }

    // Check wallet available
    const w = await q(`select coalesce(available_cents, 0) as a from user_wallets where user_id = $1`, [
      userId,
    ]).catch(() => []);
    let available = num(w[0]?.a);
    if (!w[0]) {
      // Fallback: sum available earnings
      const e = await q(
        `select coalesce(sum(amount_cents),0)::int as s from earnings
         where user_id = $1 and status = 'available'`,
        [userId],
      ).catch(() => []);
      available = num(e[0]?.s);
    }
    if (amount > available) throw new Error(`Insufficient balance (available ${available} cents).`);

    // Debit wallet if present
    if (w[0]) {
      await q(
        `update user_wallets set available_cents = available_cents - $2, updated_at = now()
         where user_id = $1 and available_cents >= $2`,
        [userId, amount],
      );
    } else {
      // Mark earnings as withdrawn (simple FIFO not implemented — flag pending total)
      await q(
        `update earnings set status = 'paid'
         where user_id = $1 and status = 'available'
           and id in (
             select id from earnings where user_id = $1 and status = 'available'
             order by available_at nulls first limit 500
           )`,
        [userId],
      ).catch(() => null);
    }

    const details = {
      method: text(p.payment_method),
      accountName: text(p.payment_account_name),
      phone: text(p.payment_phone),
      bankName: text(p.payment_bank_name),
      bankAccount: text(p.payment_bank_account),
      details: text(p.payment_details),
    };
    const auto =
      settings.withdrawAutoApproveUnderCents > 0 && amount <= settings.withdrawAutoApproveUnderCents;
    const status = auto ? "approved" : "pending";
    const reqId = id();
    await q(
      `insert into user_withdraw_requests (id, user_id, amount_cents, method, details_json, status)
       values ($1,$2,$3,$4,$5,$6)`,
      [reqId, userId, amount, details.method, JSON.stringify(details), status],
    );
    await q(
      `update profiles set last_withdraw_at = now(), withdraw_count = coalesce(withdraw_count,0) + 1
       where user_id = $1 or id = $1`,
      [userId],
    );

    return {
      ok: true,
      requestId: reqId,
      status,
      amountCents: amount,
      frequency: settings.withdrawFrequency,
    };
  });

export const adminListWithdrawRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { status?: string; limit?: number } = {}) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const status = text(data.status);
    const limit = Math.min(100, Math.max(5, num(data.limit) || 40));
    const rows = status
      ? await q(
          `select r.*, p.display_name, p.handle
           from user_withdraw_requests r
           left join profiles p on p.user_id = r.user_id
           where r.status = $1
           order by r.created_at desc limit $2`,
          [status, limit],
        )
      : await q(
          `select r.*, p.display_name, p.handle
           from user_withdraw_requests r
           left join profiles p on p.user_id = r.user_id
           order by r.created_at desc limit $1`,
          [limit],
        );
    return {
      requests: rows.map((r) => ({
        id: text(r.id),
        userId: text(r.user_id),
        name: text(r.display_name) || text(r.handle),
        amountCents: num(r.amount_cents),
        method: text(r.method),
        detailsJson: text(r.details_json),
        status: text(r.status),
        adminNote: text(r.admin_note),
        createdAt: text(r.created_at),
      })),
    };
  });

export const adminProcessWithdrawFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { requestId: string; status: "approved" | "paid" | "rejected"; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const staffId = requireUser(context);
    await requireStaff(staffId);
    const status = text(data.status);
    if (!["approved", "paid", "rejected"].includes(status)) throw new Error("Invalid status");
    const rows = await q(`select * from user_withdraw_requests where id = $1`, [text(data.requestId)]);
    if (!rows[0]) throw new Error("Request not found");
    // Refund on reject if was pending/approved and wallet was debited
    if (status === "rejected" && text(rows[0].status) !== "rejected") {
      await q(
        `update user_wallets set available_cents = available_cents + $2, updated_at = now()
         where user_id = $1`,
        [text(rows[0].user_id), num(rows[0].amount_cents)],
      ).catch(() => null);
    }
    await q(
      `update user_withdraw_requests set status = $2, admin_note = $3, processed_at = now(), processed_by = $4
       where id = $1`,
      [text(data.requestId), status, text(data.note).slice(0, 500), staffId],
    );
    return { ok: true, status };
  });

/** Whether ads are allowed for a placement (respect master + per-area flags) */
export async function adsAllowedFor(placement: string): Promise<boolean> {
  const s = await getEarningsWithdrawAdsSettings();
  if (!s.adsMasterEnabled) return false;
  switch (placement) {
    case "home":
      return s.adsHomeEnabled;
    case "article":
    case "story":
      return s.adsArticleEnabled;
    case "rail":
      return s.adsRailEnabled;
    case "social":
    case "community":
      return s.adsSocialEnabled;
    case "jobs":
      return s.adsJobsEnabled;
    case "open-feed":
    case "open_feed":
      return s.adsOpenFeedEnabled;
    case "live":
      return s.adsLiveEnabled;
    default:
      return true;
  }
}


/** @deprecated Prefer /wallet withdraw destinations. Payment profile is WITHDRAW-ONLY (LedgerlinePress pays you). */
export const PLATFORM_FIRST_PAYMENT_NOTE =
  "These details are only for LedgerlinePress to pay you on withdrawal. Other users cannot pay you directly unless your account is labelled a LedgerlinePress partner.";
