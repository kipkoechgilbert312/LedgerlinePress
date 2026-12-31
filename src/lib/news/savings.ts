/**
 * Admin-managed savings: products, locked deposits, maturity withdrawals, referrals, T&Cs.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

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

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  const role = String(rows[0]?.role || "").toLowerCase();
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
}

export type SavingsSettings = {
  enabled: boolean;
  minDepositCents: number;
  currency: string;
  howItWorks: string;
  termsHtml: string;
  referralEnabled: boolean;
  referralPercentBps: number;
  referralOnlyOnFirstDeposit: boolean;
  noTransportFeeNote: string;
  /** When true, savers must complete LedgerlinePress KYC before opening an account. */
  kycRequired: boolean;
  /** Optional desk instructions shown on the KYC step. */
  kycInstructions: string;
};

export type SavingsProduct = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  lockMonths: number;
  interestAprBps: number;
  interestType: string;
  minDepositCents: number;
  maxDepositCents: number;
  currency: string;
  active: boolean;
  sortOrder: number;
};

export type SavingsAccount = {
  id: string;
  userId: string;
  productId: string;
  productName?: string;
  lockMonths?: number;
  interestAprBps?: number;
  status: string;
  principalCents: number;
  interestAccruedCents: number;
  projectedInterestCents: number;
  currency: string;
  openedAt: string;
  maturesAt: string;
  termsAcceptedAt: string;
  referralCode: string;
  isMature: boolean;
  holderName?: string;
  holderPhone?: string;
  payoutDestination?: string;
};

function mapSettings(r: Record<string, any>): SavingsSettings {
  return {
    enabled: flag(r.enabled),
    minDepositCents: num(r.min_deposit_cents) || 1000,
    currency: text(r.currency) || "KES",
    howItWorks: text(r.how_it_works),
    termsHtml: text(r.terms_html),
    referralEnabled: r.referral_enabled === undefined || r.referral_enabled === null ? true : flag(r.referral_enabled),
    referralPercentBps: num(r.referral_percent_bps) || 0,
    referralOnlyOnFirstDeposit: r.referral_only_on_first_deposit === undefined || r.referral_only_on_first_deposit === null
      ? true
      : flag(r.referral_only_on_first_deposit),
    noTransportFeeNote: text(r.no_transport_fee_note),
    kycRequired: flag(r.kyc_required),
    kycInstructions: text(r.kyc_instructions),
  };
}

function mapProduct(r: Record<string, any>): SavingsProduct {
  return {
    id: text(r.id),
    slug: text(r.slug),
    name: text(r.name),
    summary: text(r.summary),
    description: text(r.description),
    lockMonths: num(r.lock_months) || 3,
    interestAprBps: num(r.interest_apr_bps),
    interestType: text(r.interest_type) || "simple",
    minDepositCents: num(r.min_deposit_cents),
    maxDepositCents: num(r.max_deposit_cents),
    currency: text(r.currency) || "KES",
    active: r.active === undefined || r.active === null ? flag(r.enabled) : flag(r.active),
    sortOrder: num(r.sort_order),
  };
}

/** Simple interest for lock period: principal * (apr) * (months/12) */
export function projectedInterest(principalCents: number, aprBps: number, lockMonths: number): number {
  if (principalCents <= 0 || aprBps <= 0 || lockMonths <= 0) return 0;
  return Math.round((principalCents * aprBps * lockMonths) / (10000 * 12));
}

export async function getSavingsSettings(): Promise<SavingsSettings> {
  const sql = await getSql();
  try {
    const rows = await sql`select * from savings_settings where id = 1`;
    if (rows[0]) return mapSettings(rows[0] as Record<string, any>);
  } catch {
    /* migration not applied */
  }
  return {
    enabled: false,
    minDepositCents: 1000,
    currency: "KES",
    howItWorks: "",
    termsHtml: "",
    referralEnabled: true,
    referralPercentBps: 500,
    referralOnlyOnFirstDeposit: true,
    noTransportFeeNote: "Withdrawals at maturity have no transport or handling fees.",
    kycRequired: false,
    kycInstructions: "",
  };
}

export async function saveSavingsSettings(input: Partial<SavingsSettings>): Promise<void> {
  const sql = await getSql();
  const cur = await getSavingsSettings();
  const next = { ...cur, ...input };
  try {
    await sql`
      insert into savings_settings (
        id, enabled, min_deposit_cents, currency, how_it_works, terms_html,
        referral_enabled, referral_percent_bps, referral_only_on_first_deposit, no_transport_fee_note,
        kyc_required, kyc_instructions, updated_at
      ) values (
        1, ${Boolean(next.enabled)}, ${Math.max(0, Math.round(next.minDepositCents))},
        ${text(next.currency).slice(0, 8) || "KES"},
        ${text(next.howItWorks).slice(0, 20000)},
        ${text(next.termsHtml).slice(0, 50000)},
        ${Boolean(next.referralEnabled)},
        ${Math.max(0, Math.min(5000, Math.round(next.referralPercentBps)))},
        ${Boolean(next.referralOnlyOnFirstDeposit)},
        ${text(next.noTransportFeeNote).slice(0, 500)},
        ${Boolean(next.kycRequired)},
        ${text(next.kycInstructions).slice(0, 4000)},
        now()
      )
      on conflict (id) do update set
        enabled = excluded.enabled,
        min_deposit_cents = excluded.min_deposit_cents,
        currency = excluded.currency,
        how_it_works = excluded.how_it_works,
        terms_html = excluded.terms_html,
        referral_enabled = excluded.referral_enabled,
        referral_percent_bps = excluded.referral_percent_bps,
        referral_only_on_first_deposit = excluded.referral_only_on_first_deposit,
        no_transport_fee_note = excluded.no_transport_fee_note,
        kyc_required = excluded.kyc_required,
        kyc_instructions = excluded.kyc_instructions,
        updated_at = now()
    `;
  } catch {
    // Pre-migration fallback without KYC columns
    await sql`
      insert into savings_settings (
        id, enabled, min_deposit_cents, currency, how_it_works, terms_html,
        referral_enabled, referral_percent_bps, referral_only_on_first_deposit, no_transport_fee_note, updated_at
      ) values (
        1, ${Boolean(next.enabled)}, ${Math.max(0, Math.round(next.minDepositCents))},
        ${text(next.currency).slice(0, 8) || "KES"},
        ${text(next.howItWorks).slice(0, 20000)},
        ${text(next.termsHtml).slice(0, 50000)},
        ${Boolean(next.referralEnabled)},
        ${Math.max(0, Math.min(5000, Math.round(next.referralPercentBps)))},
        ${Boolean(next.referralOnlyOnFirstDeposit)},
        ${text(next.noTransportFeeNote).slice(0, 500)},
        now()
      )
      on conflict (id) do update set
        enabled = excluded.enabled,
        min_deposit_cents = excluded.min_deposit_cents,
        currency = excluded.currency,
        how_it_works = excluded.how_it_works,
        terms_html = excluded.terms_html,
        referral_enabled = excluded.referral_enabled,
        referral_percent_bps = excluded.referral_percent_bps,
        referral_only_on_first_deposit = excluded.referral_only_on_first_deposit,
        no_transport_fee_note = excluded.no_transport_fee_note,
        updated_at = now()
    `;
  }
}

export async function listSavingsProducts(activeOnly = false): Promise<SavingsProduct[]> {
  const sql = await getSql();
  try {
    let rows;
    try {
      rows = activeOnly
        ? await sql`select * from savings_products where active = true order by sort_order, name`
        : await sql`select * from savings_products order by sort_order, name`;
    } catch {
      rows = activeOnly
        ? await sql`select * from savings_products where coalesce(enabled, true) = true order by sort_order, name`
        : await sql`select * from savings_products order by sort_order, name`;
    }
    return rows.map((r: Record<string, any>) => mapProduct(r));
  } catch {
    return [];
  }
}

export async function saveSavingsProduct(input: Partial<SavingsProduct> & { name: string }): Promise<SavingsProduct> {
  const sql = await getSql();
  const id = text(input.id) || crypto.randomUUID();
  let slug = text(input.slug).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  if (!slug) slug = text(input.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || id.slice(0, 8);
  await sql`
    insert into savings_products (
      id, slug, name, summary, description, lock_months, interest_apr_bps, interest_type,
      min_deposit_cents, max_deposit_cents, currency, active, sort_order, updated_at
    ) values (
      ${id}, ${slug}, ${text(input.name).slice(0, 80)},
      ${text(input.summary).slice(0, 300)}, ${text(input.description).slice(0, 4000)},
      ${Math.max(1, Math.min(120, Math.round(input.lockMonths || 3)))},
      ${Math.max(0, Math.min(50000, Math.round(input.interestAprBps || 0)))},
      ${text(input.interestType) === "none" ? "none" : "simple"},
      ${Math.max(0, Math.round(input.minDepositCents || 0))},
      ${Math.max(0, Math.round(input.maxDepositCents || 0))},
      ${text(input.currency).slice(0, 8) || "KES"},
      ${input.active !== false},
      ${Math.round(input.sortOrder || 0)},
      now()
    )
    on conflict (id) do update set
      slug = excluded.slug,
      name = excluded.name,
      summary = excluded.summary,
      description = excluded.description,
      lock_months = excluded.lock_months,
      interest_apr_bps = excluded.interest_apr_bps,
      interest_type = excluded.interest_type,
      min_deposit_cents = excluded.min_deposit_cents,
      max_deposit_cents = excluded.max_deposit_cents,
      currency = excluded.currency,
      active = excluded.active,
      sort_order = excluded.sort_order,
      updated_at = now()
  `;
  const rows = await sql`select * from savings_products where id = ${id}`;
  return mapProduct(rows[0] as Record<string, any>);
}

function referralCodeFor(userId: string): string {
  return ("S" + userId.replace(/[^a-zA-Z0-9]/g, "").slice(-10)).toUpperCase().slice(0, 12);
}


async function userKycStatus(userId: string): Promise<{
  verified: boolean;
  pending: boolean;
  requestStatus: string;
}> {
  const sql = await getSql();
  try {
    const prof = await sql`
      select coalesce(ledgerline_verified, false) as lv,
             coalesce(admin_verified, false) as av
      from profiles where user_id = ${userId} or id = ${userId} limit 1
    `;
    const verified = flag(prof[0]?.lv) || flag(prof[0]?.av);
    if (verified) return { verified: true, pending: false, requestStatus: "approved" };
    const reqs = await sql`
      select status from ledgerline_verification_requests
      where user_id = ${userId} order by created_at desc limit 1
    `;
    const st = text(reqs[0]?.status);
    return {
      verified: false,
      pending: st === "pending",
      requestStatus: st || "none",
    };
  } catch {
    return { verified: false, pending: false, requestStatus: "none" };
  }
}

export async function openSavingsAccount(input: {
  userId: string;
  productId: string;
  acceptTerms: boolean;
  referralCode?: string;
  holderName?: string;
  holderPhone?: string;
  payoutDestination?: string;
  openNote?: string;
}): Promise<SavingsAccount> {
  if (!input.acceptTerms) throw new Error("You must read and accept the terms and conditions.");
  const holderName = text(input.holderName).trim().slice(0, 120);
  const holderPhone = text(input.holderPhone).trim().slice(0, 40);
  if (!holderName) throw new Error("Enter the account holder full name.");
  if (!holderPhone) throw new Error("Enter a phone number for the account.");
  const settings = await getSavingsSettings();
  if (!settings.enabled) throw new Error("Savings are not open right now.");
  if (settings.kycRequired) {
    const kyc = await userKycStatus(input.userId);
    if (!kyc.verified) {
      if (kyc.pending) {
        throw new Error(
          "Your KYC verification is pending review by LedgerlinePress. You can open a savings account once it is approved.",
        );
      }
      throw new Error(
        "KYC verification is required before opening a savings account. Complete identity verification first.",
      );
    }
  }
  const sql = await getSql();
  const products = await sql`select * from savings_products where id = ${input.productId} and active = true`;
  if (!products[0]) throw new Error("That savings product is not available.");
  const p = mapProduct(products[0] as Record<string, any>);
  const id = crypto.randomUUID();
  const opened = new Date();
  const matures = new Date(opened);
  matures.setMonth(matures.getMonth() + p.lockMonths);
  const refCode = referralCodeFor(input.userId);
  const payout = text(input.payoutDestination).trim().slice(0, 400);
  const openNote = text(input.openNote).trim().slice(0, 500);

  try {
    await sql`
      insert into savings_accounts (
        id, user_id, product_id, status, principal_cents, interest_accrued_cents, currency,
        opened_at, matures_at, terms_accepted_at, terms_version, referral_code,
        holder_name, holder_phone, payout_destination, open_note
      ) values (
        ${id}, ${input.userId}, ${p.id}, 'active', 0, 0, ${p.currency},
        ${opened.toISOString()}, ${matures.toISOString()}, now(), '1', ${refCode},
        ${holderName}, ${holderPhone}, ${payout}, ${openNote}
      )
    `;
  } catch {
    // Fallback if migration 0152 not applied yet
    await sql`
      insert into savings_accounts (
        id, user_id, product_id, status, principal_cents, interest_accrued_cents, currency,
        opened_at, matures_at, terms_accepted_at, terms_version, referral_code
      ) values (
        ${id}, ${input.userId}, ${p.id}, 'active', 0, 0, ${p.currency},
        ${opened.toISOString()}, ${matures.toISOString()}, now(), '1', ${refCode}
      )
    `;
  }

  // Link referral if code belongs to another saver / member
  const code = text(input.referralCode).trim().toUpperCase();
  if (code && settings.referralEnabled) {
    try {
      const referrer = await sql`
        select user_id from savings_accounts where referral_code = ${code} and user_id <> ${input.userId} limit 1
      `;
      let referrerId = text(referrer[0]?.user_id);
      if (!referrerId) {
        const prof = await sql`
          select user_id from profiles where upper(referral_code) = ${code} and user_id <> ${input.userId} limit 1
        `;
        referrerId = text(prof[0]?.user_id);
      }
      if (referrerId) {
        await sql`
          insert into savings_referrals (id, referrer_user_id, referee_user_id, referee_account_id, status)
          values (${crypto.randomUUID()}, ${referrerId}, ${input.userId}, ${id}, 'pending')
          on conflict (referrer_user_id, referee_user_id) do nothing
        `;
      }
    } catch {
      /* optional */
    }
  }

  return getAccountForUser(input.userId, id) as Promise<SavingsAccount>;
}

async function getAccountForUser(userId: string, accountId: string): Promise<SavingsAccount> {
  const list = await listUserSavingsAccounts(userId);
  const a = list.find((x) => x.id === accountId);
  if (!a) throw new Error("Account not found.");
  return a;
}

export async function listUserSavingsAccounts(userId: string): Promise<SavingsAccount[]> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select a.*, p.name as product_name, p.lock_months, p.interest_apr_bps
      from savings_accounts a
      join savings_products p on p.id = a.product_id
      where a.user_id = ${userId}
      order by a.opened_at desc
    `;
    const now = Date.now();
    return rows.map((r: Record<string, any>) => {
      const principal = num(r.principal_cents);
      const lockMonths = num(r.lock_months) || 3;
      const apr = num(r.interest_apr_bps);
      const maturesAt = text(r.matures_at);
      const matureTime = new Date(maturesAt).getTime();
      const isMature = Number.isFinite(matureTime) && matureTime <= now;
      return {
        id: text(r.id),
        userId: text(r.user_id),
        productId: text(r.product_id),
        productName: text(r.product_name),
        lockMonths,
        interestAprBps: apr,
        status: text(r.status),
        principalCents: principal,
        interestAccruedCents: num(r.interest_accrued_cents),
        projectedInterestCents: projectedInterest(principal, apr, lockMonths),
        currency: text(r.currency) || "KES",
        openedAt: text(r.opened_at),
        maturesAt,
        termsAcceptedAt: text(r.terms_accepted_at),
        referralCode: text(r.referral_code),
        isMature,
        holderName: text(r.holder_name),
        holderPhone: text(r.holder_phone),
        payoutDestination: text(r.payout_destination),
      };
    });
  } catch {
    return [];
  }
}

export async function listUserWithdrawals(userId: string) {
  const sql = await getSql();
  try {
    const rows = await sql`
      select w.*, p.name as product_name
      from savings_withdrawals w
      join savings_accounts a on a.id = w.account_id
      join savings_products p on p.id = a.product_id
      where w.user_id = ${userId}
      order by w.requested_at desc
      limit 100
    `;
    return rows.map((r: Record<string, any>) => ({
      id: text(r.id),
      accountId: text(r.account_id),
      productName: text(r.product_name),
      principalCents: num(r.principal_cents),
      interestCents: num(r.interest_cents),
      totalCents: num(r.total_cents),
      currency: text(r.currency) || "KES",
      status: text(r.status),
      destination: text(r.destination),
      requestedAt: text(r.requested_at),
      processedAt: text(r.processed_at),
    }));
  } catch {
    return [];
  }
}

export async function createSavingsDeposit(input: {
  userId: string;
  accountId: string;
  amountCents: number;
  method: string;
  paymentRef?: string;
  note?: string;
  phone?: string;
}): Promise<{ depositId: string; status: string; message?: string; stk?: any }> {
  const settings = await getSavingsSettings();
  if (!settings.enabled) throw new Error("Savings are not open.");
  const sql = await getSql();
  const acc = await sql`
    select a.*, p.min_deposit_cents as pmin, p.max_deposit_cents as pmax, p.currency as pcur
    from savings_accounts a
    join savings_products p on p.id = a.product_id
    where a.id = ${input.accountId} and a.user_id = ${input.userId}
  `;
  if (!acc[0]) throw new Error("Savings account not found.");
  if (text(acc[0].status) !== "active") throw new Error("This account is not accepting deposits.");
  const amount = Math.round(input.amountCents);
  if (amount <= 0) throw new Error("Enter a positive amount.");
  const productMin = num(acc[0].pmin);
  const min = productMin > 0 ? productMin : settings.minDepositCents;
  if (amount < min) throw new Error(`Minimum deposit is ${(min / 100).toFixed(2)} ${settings.currency}.`);
  const max = num(acc[0].pmax);
  if (max > 0 && amount > max) throw new Error(`Maximum deposit is ${(max / 100).toFixed(2)}.`);

  const method = text(input.method).slice(0, 30) || "mpesa";
  const paymentRef = text(input.paymentRef).slice(0, 80);
  const id = crypto.randomUUID();
  // Never auto-confirm from client-supplied refs — only STK callback or admin confirm credits funds
  const status = "pending";

  try {
    await sql`
      insert into savings_deposits (
        id, account_id, user_id, amount_cents, currency, method, payment_ref, status, note, confirmed_at
      ) values (
        ${id}, ${input.accountId}, ${input.userId}, ${amount}, ${text(acc[0].pcur) || settings.currency},
        ${method}, ${paymentRef}, ${status}, ${text(input.note).slice(0, 300)},
        null
      )
    `;
  } catch (e: any) {
    if (String(e?.message || e).toLowerCase().includes("unique")) {
      throw new Error("That payment reference was already used.");
    }
    throw e;
  }

  let stk: { checkoutRequestId?: string; merchantRequestId?: string } | null = null;
  let message = "Deposit recorded as pending. Funds credit after verified payment.";
  if (method === "mpesa_stk" || method === "stk") {
    try {
      const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
      const cfg = await getMpesaConfigFromSettings();
      if (!cfg.enabled || !cfg.consumerKey || !cfg.passkey || !cfg.shortcode) {
        message = "M-Pesa STK is not configured. Choose another payment method or wait for admin setup.";
      } else {
        const phone = text((input as any).phone || paymentRef).replace(/\D/g, "");
        if (!phone || phone.length < 9) {
          message = "Enter a valid M-Pesa phone number for STK Push.";
        } else {
          const origin =
            (typeof process !== "undefined" && (process.env.BETTER_AUTH_URL || process.env.SITE_URL)) ||
            "https://www.ledgerlinepress.com";
          const callbackUrl = `${String(origin).replace(/\/$/, "")}/api/mpesa/stk-callback`;
          const res = await stkPush(
            cfg,
            phone,
            Math.ceil(amount / 100),
            `WB-${id.slice(0, 8)}`,
            "Wealth Builder",
            callbackUrl,
          );
          stk = {
            checkoutRequestId: res.checkoutRequestId || (res as any).CheckoutRequestID,
            merchantRequestId: (res as any).merchantRequestId || (res as any).MerchantRequestID,
          };
          if (stk.checkoutRequestId) {
            try {
              await sql`
                update savings_deposits set payment_ref = ${stk.checkoutRequestId}, note = ${"stk_sent"}
                where id = ${id}
              `;
            } catch {
              /* */
            }
            message = "STK Push sent. Complete the prompt on your phone. Your investment credits only after payment is verified.";
          }
        }
      }
    } catch (e: any) {
      message = e?.message || "Could not start STK Push. Try again or use a manual payment method.";
    }
  } else if (paymentRef) {
    message = "Deposit submitted with your reference. An administrator will verify payment before crediting.";
  }

  return { depositId: id, status: stk?.checkoutRequestId ? "stk_sent" : status, message, stk };
}

async function applyConfirmedDeposit(depositId: string): Promise<void> {
  const sql = await getSql();
  const rows = await sql`select * from savings_deposits where id = ${depositId}`;
  const d = rows[0];
  if (!d || text(d.status) !== "confirmed") return;

  await sql`
    update savings_accounts
    set principal_cents = principal_cents + ${num(d.amount_cents)},
        updated_at = now()
    where id = ${text(d.account_id)} and status = 'active'
  `;

  // Referral bonus on first confirmed deposit
  try {
    const settings = await getSavingsSettings();
    if (!settings.referralEnabled || settings.referralPercentBps <= 0) return;
    const refRows = await sql`
      select * from savings_referrals
      where referee_user_id = ${text(d.user_id)} and status = 'pending'
      limit 1
    `;
    const ref = refRows[0];
    if (!ref) return;
    if (settings.referralOnlyOnFirstDeposit) {
      const prior = await sql`
        select count(*)::int as n from savings_deposits
        where user_id = ${text(d.user_id)} and status = 'confirmed' and id <> ${depositId}
      `;
      if (num(prior[0]?.n) > 0) return;
    }
    const bonus = Math.round((num(d.amount_cents) * settings.referralPercentBps) / 10000);
    if (bonus <= 0) return;
    await sql`
      update savings_referrals
      set bonus_cents = ${bonus},
          percent_bps = ${settings.referralPercentBps},
          status = 'earned',
          deposit_id = ${depositId}
      where id = ${text(ref.id)}
    `;
  } catch {
    /* referral optional */
  }
}

/** Admin or payment webhook confirms a pending deposit by id or payment_ref */
export async function confirmSavingsDeposit(opts: {
  depositId?: string;
  paymentRef?: string;
}): Promise<void> {
  const sql = await getSql();
  let row: Record<string, any> | undefined;
  if (opts.depositId) {
    const rows = await sql`select * from savings_deposits where id = ${opts.depositId}`;
    row = rows[0] as Record<string, any>;
  } else if (opts.paymentRef) {
    const rows = await sql`select * from savings_deposits where payment_ref = ${opts.paymentRef}`;
    row = rows[0] as Record<string, any>;
  }
  if (!row) throw new Error("Deposit not found.");
  if (text(row.status) === "confirmed") return;
  await sql`
    update savings_deposits
    set status = 'confirmed', confirmed_at = now()
    where id = ${text(row.id)}
  `;
  await applyConfirmedDeposit(text(row.id));
}

export async function requestSavingsWithdrawal(input: {
  userId: string;
  accountId: string;
  destination?: string;
}): Promise<string> {
  const sql = await getSql();
  const rows = await sql`
    select a.*, p.lock_months, p.interest_apr_bps
    from savings_accounts a
    join savings_products p on p.id = a.product_id
    where a.id = ${input.accountId} and a.user_id = ${input.userId}
  `;
  if (!rows[0]) throw new Error("Account not found.");
  const a = rows[0];
  if (text(a.status) !== "active" && text(a.status) !== "matured") {
    throw new Error("Withdrawal is not available for this account status.");
  }
  const matures = new Date(text(a.matures_at)).getTime();
  if (!Number.isFinite(matures) || matures > Date.now()) {
    throw new Error("This account has not matured yet. Withdrawal is only available after the lock period.");
  }
  const principal = num(a.principal_cents);
  if (principal <= 0) throw new Error("Nothing to withdraw.");
  const interest = projectedInterest(principal, num(a.interest_apr_bps), num(a.lock_months));
  const total = principal + interest;
  const id = crypto.randomUUID();
  await sql`
    insert into savings_withdrawals (
      id, account_id, user_id, principal_cents, interest_cents, total_cents, currency, status, destination
    ) values (
      ${id}, ${input.accountId}, ${input.userId}, ${principal}, ${interest}, ${total},
      ${text(a.currency) || "KES"}, 'requested', ${text(input.destination).slice(0, 400)}
    )
  `;
  await sql`
    update savings_accounts
    set status = 'pending_withdrawal',
        interest_accrued_cents = ${interest},
        updated_at = now()
    where id = ${input.accountId}
  `;
  return id;
}

export async function adminListWithdrawals(status?: string) {
  const sql = await getSql();
  const rows = status
    ? await sql`
        select w.*, a.product_id, p.name as product_name, pr.display_name
        from savings_withdrawals w
        join savings_accounts a on a.id = w.account_id
        join savings_products p on p.id = a.product_id
        left join profiles pr on pr.user_id = w.user_id
        where w.status = ${status}
        order by w.requested_at desc limit 100
      `
    : await sql`
        select w.*, a.product_id, p.name as product_name, pr.display_name
        from savings_withdrawals w
        join savings_accounts a on a.id = w.account_id
        join savings_products p on p.id = a.product_id
        left join profiles pr on pr.user_id = w.user_id
        order by w.requested_at desc limit 100
      `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    accountId: text(r.account_id),
    userId: text(r.user_id),
    displayName: text(r.display_name),
    productName: text(r.product_name),
    principalCents: num(r.principal_cents),
    interestCents: num(r.interest_cents),
    totalCents: num(r.total_cents),
    currency: text(r.currency),
    status: text(r.status),
    destination: text(r.destination),
    adminNote: text(r.admin_note),
    requestedAt: text(r.requested_at),
  }));
}

export async function adminResolveWithdrawal(input: {
  id: string;
  status: "approved" | "paid" | "rejected";
  adminNote?: string;
}): Promise<void> {
  const sql = await getSql();
  const rows = await sql`select * from savings_withdrawals where id = ${input.id}`;
  if (!rows[0]) throw new Error("Withdrawal not found.");
  const w = rows[0];
  await sql`
    update savings_withdrawals
    set status = ${input.status},
        admin_note = ${text(input.adminNote).slice(0, 500)},
        processed_at = now()
    where id = ${input.id}
  `;
  if (input.status === "paid") {
    await sql`
      update savings_accounts
      set status = 'closed',
          principal_cents = 0,
          closed_at = now(),
          updated_at = now()
      where id = ${text(w.account_id)}
    `;
  } else if (input.status === "rejected") {
    await sql`
      update savings_accounts
      set status = 'matured', updated_at = now()
      where id = ${text(w.account_id)}
    `;
  } else if (input.status === "approved") {
    await sql`
      update savings_accounts set status = 'pending_withdrawal', updated_at = now()
      where id = ${text(w.account_id)}
    `;
  }
}

export async function adminSavingsStats() {
  const sql = await getSql();
  try {
    const savers = await sql`select count(distinct user_id)::int as n from savings_accounts where status in ('active','matured','pending_withdrawal')`;
    const active = await sql`select count(*)::int as n from savings_accounts where status = 'active'`;
    const principal = await sql`select coalesce(sum(principal_cents),0)::bigint as s from savings_accounts where status in ('active','matured','pending_withdrawal')`;
    const deposits = await sql`select coalesce(sum(amount_cents),0)::bigint as s from savings_deposits where status = 'confirmed'`;
    const pendingWd = await sql`select count(*)::int as n from savings_withdrawals where status in ('requested','approved')`;
    const products = await listSavingsProducts(false);
    return {
      savers: num(savers[0]?.n),
      activeAccounts: num(active[0]?.n),
      totalPrincipalCents: num(principal[0]?.s),
      totalDepositedCents: num(deposits[0]?.s),
      pendingWithdrawals: num(pendingWd[0]?.n),
      products: products.length,
    };
  } catch {
    return { savers: 0, activeAccounts: 0, totalPrincipalCents: 0, totalDepositedCents: 0, pendingWithdrawals: 0, products: 0 };
  }
}

export async function listUserDeposits(userId: string, accountId?: string) {
  const sql = await getSql();
  const rows = accountId
    ? await sql`select * from savings_deposits where user_id = ${userId} and account_id = ${accountId} order by created_at desc limit 50`
    : await sql`select * from savings_deposits where user_id = ${userId} order by created_at desc limit 50`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    accountId: text(r.account_id),
    amountCents: num(r.amount_cents),
    currency: text(r.currency),
    method: text(r.method),
    paymentRef: text(r.payment_ref),
    status: text(r.status),
    createdAt: text(r.created_at),
  }));
}

// ---------- Server functions ----------

export const savingsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
  const settings = await getSavingsSettings();
  // Active products only — rates/durations come from admin, never hardcoded
  const products = settings.enabled ? await listSavingsProducts(true) : [];
  return {
    settings: {
      enabled: settings.enabled,
      currency: settings.currency,
      minDepositCents: settings.minDepositCents,
      howItWorks: settings.howItWorks,
      termsHtml: settings.termsHtml,
      noTransportFeeNote: settings.noTransportFeeNote,
      referralEnabled: settings.referralEnabled,
      kycRequired: settings.kycRequired,
    },
    products,
  };
});

export const savingsMineFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any).userId as string;
    if (!userId) throw new Error("Sign in required");
    const settings = await getSavingsSettings();
    const products = settings.enabled ? await listSavingsProducts(true) : [];
    const accounts = await listUserSavingsAccounts(userId);
    const deposits = await listUserDeposits(userId);
    const withdrawals = await listUserWithdrawals(userId);
    const totalPrincipal = accounts.reduce((s, a) => s + (a.principalCents || 0), 0);
    const totalProjectedInterest = accounts.reduce((s, a) => s + (a.projectedInterestCents || 0), 0);
    const totalInterestPaid = withdrawals
      .filter((w) => w.status === "paid")
      .reduce((s, w) => s + (w.interestCents || 0), 0);
    const kyc = await userKycStatus(userId);
    return {
      settings,
      products,
      accounts,
      deposits,
      withdrawals,
      summary: {
        totalPrincipal,
        totalProjectedInterest,
        totalInterestPaid,
        activeAccounts: accounts.filter((a) => a.status === "active").length,
        currency: settings.currency,
      },
      kyc: {
        required: !!settings.kycRequired,
        verified: kyc.verified,
        pending: kyc.pending,
        status: kyc.requestStatus,
        instructions: settings.kycInstructions || "",
      },
    };
  });

export const savingsOpenFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    productId: string;
    acceptTerms: boolean;
    referralCode?: string;
    holderName?: string;
    holderPhone?: string;
    payoutDestination?: string;
    openNote?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    if (!userId) throw new Error("Sign in required");
    const account = await openSavingsAccount({ userId, ...data });
    return { message: "Savings account opened. You can deposit now.", account };
  });

export const savingsDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    accountId: string; amountCents: number; method: string; paymentRef?: string; note?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    return createSavingsDeposit({ userId, ...data });
  });

export const savingsWithdrawFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { accountId: string; destination?: string }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    const id = await requestSavingsWithdrawal({ userId, ...data });
    return { message: "Withdrawal requested. An admin will process payout with interest. No transport fee applies.", id };
  });

export const savingsAdminSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return {
      settings: await getSavingsSettings(),
      products: await listSavingsProducts(false),
      stats: await adminSavingsStats(),
      withdrawals: await adminListWithdrawals(),
    };
  });

export const savingsAdminSaveSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Partial<SavingsSettings>) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await saveSavingsSettings(data);
    return "Savings settings saved.";
  });

export const savingsAdminSaveProductFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Partial<SavingsProduct> & { name: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    const product = await saveSavingsProduct(data);
    return { message: "Product saved.", product };
  });

export const savingsAdminConfirmDepositFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { depositId: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await confirmSavingsDeposit({ depositId: data.depositId });
    return "Deposit confirmed.";
  });

export const savingsAdminResolveWithdrawalFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: "approved" | "paid" | "rejected"; adminNote?: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await adminResolveWithdrawal(data);
    return "Withdrawal updated.";
  });
