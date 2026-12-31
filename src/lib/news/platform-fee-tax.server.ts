/**
 * Platform fee + tax on gifts and earnings.
 * LedgerlinePress sets basis points (bps: 1000 = 10%). Can disable either.
 */
import { randomBytes } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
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

const STAFF = new Set(["admin", "super_admin", "accountant", "editor"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

export type FeeTaxPolicy = {
  platformFeeEnabled: boolean;
  giftFeeBps: number;
  earningsFeeBps: number;
  feeLabel: string;
  taxEnabled: boolean;
  taxBps: number;
  taxLabel: string;
  taxOnGiftsEnabled: boolean;
  taxOnGiftsBps: number;
  depositFeeEnabled: boolean;
  depositFeeBps: number;
};

export type SplitResult = {
  grossCents: number;
  feeCents: number;
  taxCents: number;
  netCents: number;
  feeBps: number;
  taxBps: number;
};

function clampBps(n: number) {
  return Math.min(9000, Math.max(0, Math.round(n))); // max 90%
}

export async function getFeeTaxPolicy(): Promise<FeeTaxPolicy> {
  try {
    const rows = await q(
      `select
         coalesce(platform_fee_enabled, true) as platform_fee_enabled,
         coalesce(platform_fee_gift_bps, 1000) as platform_fee_gift_bps,
         coalesce(platform_fee_earnings_bps, 1000) as platform_fee_earnings_bps,
         coalesce(platform_fee_label, 'Platform fee') as platform_fee_label,
         coalesce(earnings_tax_enabled, false) as earnings_tax_enabled,
         coalesce(earnings_tax_rate_bps, 500) as earnings_tax_rate_bps,
         coalesce(earnings_tax_label, 'Tax') as earnings_tax_label,
         coalesce(tax_on_gifts_enabled, false) as tax_on_gifts_enabled,
         coalesce(tax_on_gifts_bps, earnings_tax_rate_bps, 500) as tax_on_gifts_bps,
         coalesce(deposit_fee_enabled, false) as deposit_fee_enabled,
         coalesce(deposit_fee_bps, 0) as deposit_fee_bps
       from site_settings where id = 1`,
    );
    const r = rows[0] || {};
    return {
      platformFeeEnabled: r.platform_fee_enabled == null ? true : flag(r.platform_fee_enabled),
      giftFeeBps: clampBps(num(r.platform_fee_gift_bps) || 1000),
      earningsFeeBps: clampBps(num(r.platform_fee_earnings_bps) || 1000),
      feeLabel: text(r.platform_fee_label) || "Platform fee",
      taxEnabled: flag(r.earnings_tax_enabled),
      taxBps: clampBps(num(r.earnings_tax_rate_bps) || 500),
      taxLabel: text(r.earnings_tax_label) || "Tax",
      taxOnGiftsEnabled: flag(r.tax_on_gifts_enabled),
      taxOnGiftsBps: clampBps(num(r.tax_on_gifts_bps) || 500),
      depositFeeEnabled: flag(r.deposit_fee_enabled),
      depositFeeBps: clampBps(num(r.deposit_fee_bps) || 0),
    };
  } catch {
    return {
      platformFeeEnabled: true,
      giftFeeBps: 1000,
      earningsFeeBps: 1000,
      feeLabel: "Platform fee",
      taxEnabled: false,
      taxBps: 500,
      taxLabel: "Tax",
      taxOnGiftsEnabled: false,
      taxOnGiftsBps: 500,
      depositFeeEnabled: false,
      depositFeeBps: 0,
    };
  }
}

/** Split gross amount into fee, tax, net (fee first, then tax on remainder — common marketplace pattern) */
export function splitGross(
  grossCents: number,
  feeBps: number,
  taxBps: number,
  feeEnabled: boolean,
  taxEnabled: boolean,
): SplitResult {
  const gross = Math.max(0, Math.round(grossCents));
  const feeCents = feeEnabled && feeBps > 0 ? Math.floor((gross * feeBps) / 10000) : 0;
  const afterFee = gross - feeCents;
  const taxCents = taxEnabled && taxBps > 0 ? Math.floor((afterFee * taxBps) / 10000) : 0;
  const netCents = Math.max(0, afterFee - taxCents);
  return {
    grossCents: gross,
    feeCents,
    taxCents,
    netCents,
    feeBps: feeEnabled ? feeBps : 0,
    taxBps: taxEnabled ? taxBps : 0,
  };
}

export async function splitGiftAmount(grossCents: number): Promise<SplitResult> {
  const p = await getFeeTaxPolicy();
  return splitGross(
    grossCents,
    p.giftFeeBps,
    p.taxOnGiftsBps,
    p.platformFeeEnabled,
    p.taxOnGiftsEnabled,
  );
}

export async function splitEarningsAmount(grossCents: number): Promise<SplitResult> {
  const p = await getFeeTaxPolicy();
  return splitGross(
    grossCents,
    p.earningsFeeBps,
    p.taxBps,
    p.platformFeeEnabled,
    p.taxEnabled,
  );
}

/** Persist platform revenue row + auto-deposit fee+tax into admin float account */
export async function recordPlatformTake(input: {
  sourceType: string;
  sourceId: string;
  userId: string;
  split: SplitResult;
  note?: string;
}) {
  const take = input.split.feeCents + input.split.taxCents;
  if (take <= 0 && input.split.feeCents <= 0 && input.split.taxCents <= 0) return;
  const ledgerId = id();
  try {
    await q(
      `insert into platform_revenue_ledger
         (id, source_type, source_id, user_id, gross_cents, fee_cents, tax_cents, net_cents, fee_bps, tax_bps, note)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        ledgerId,
        input.sourceType.slice(0, 40),
        input.sourceId.slice(0, 80),
        input.userId.slice(0, 80),
        input.split.grossCents,
        input.split.feeCents,
        input.split.taxCents,
        input.split.netCents,
        input.split.feeBps,
        input.split.taxBps,
        text(input.note).slice(0, 200),
      ],
    );
  } catch {
    /* table may not exist yet */
  }

  // Auto-deposit platform take into admin float account
  if (take > 0) {
    try {
      const settings = await q(
        `select coalesce(platform_auto_deposit_enabled, true) as auto_dep,
                coalesce(platform_revenue_account_id, 'float-platform-revenue') as acct
         from site_settings where id = 1`,
      );
      const auto = settings[0]?.auto_dep == null ? true : flag(settings[0].auto_dep);
      if (!auto) return;
      const accountId = text(settings[0]?.acct) || "float-platform-revenue";
      // Ensure account exists
      await q(
        `insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order, active)
         values ($1, 'platform_revenue', 'Platform revenue (fees & tax)', 'system', 'KES', 0, 0, 0, true)
         on conflict (id) do nothing`,
        [accountId],
      ).catch(() => null);
      const { recordFloatMovement } = await import("./float");
      await recordFloatMovement({
        accountId,
        kind: "fee",
        amountCents: take,
        note: `Platform fee/tax from ${input.sourceType}: ${text(input.note)}`.slice(0, 500),
        ref: ledgerId.slice(0, 120),
        actorId: "system",
      });
    } catch {
      /* float not ready */
    }
  }
}

/**
 * Apply fee+tax and insert net earnings for a creator.
 * Returns net credited amount.
 */
export async function creditCreatorNet(input: {
  userId: string;
  grossCents: number;
  kind: string;
  refKey: string;
  note: string;
  sourceType: "gift" | "social_earn" | "live_earn" | "reader_earn" | "other";
  sourceId?: string;
  mode?: "gift" | "earnings";
}): Promise<SplitResult> {
  const mode = input.mode || (input.sourceType === "gift" ? "gift" : "earnings");
  const split =
    mode === "gift"
      ? await splitGiftAmount(input.grossCents)
      : await splitEarningsAmount(input.grossCents);

  if (split.netCents > 0) {
    await q(
      `insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
       values ($1,$2,null,$3,$4,$5,$6,'available',now())
       on conflict (ref_key) do nothing`,
      [
        id(),
        input.userId,
        input.kind.slice(0, 40),
        split.netCents,
        input.refKey.slice(0, 120),
        `${input.note} (net after fee/tax)`.slice(0, 200),
      ],
    ).catch(() => null);

    try {
      await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [
        input.userId,
      ]);
      await q(
        `update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
        [input.userId, split.netCents],
      );
    } catch {
      /* */
    }
  }

  await recordPlatformTake({
    sourceType: input.sourceType,
    sourceId: input.sourceId || input.refKey,
    userId: input.userId,
    split,
    note: input.note,
  });

  return split;
}



/**
 * SITE-WIDE helper: credit user wallet after platform fee (for deposits / tips / any cash credit).
 * Use this instead of raw available_cents += gross anywhere money is credited to users.
 */
export async function creditWalletWithFee(input: {
  userId: string;
  grossCents: number;
  sourceType?: string;
  sourceId?: string;
  note?: string;
  /** deposit | earnings — which fee schedule */
  mode?: "deposit" | "earnings" | "gift";
}): Promise<SplitResult> {
  const gross = Math.max(0, Math.round(input.grossCents));
  if (gross <= 0) {
    return { grossCents: 0, feeCents: 0, taxCents: 0, netCents: 0, feeBps: 0, taxBps: 0 };
  }

  let split: SplitResult;
  if (input.mode === "deposit") {
    // Deposit fee schedule
    try {
      const rows = await q(
        `select coalesce(deposit_fee_enabled, false) as on,
                coalesce(deposit_fee_bps, 0) as bps,
                coalesce(platform_fee_enabled, true) as fee_on
         from site_settings where id = 1`,
      );
      const depOn = flag(rows[0]?.on);
      const bps = clampBps(num(rows[0]?.bps));
      split = splitGross(gross, bps, 0, depOn, false);
    } catch {
      split = splitGross(gross, 0, 0, false, false);
    }
  } else if (input.mode === "gift") {
    split = await splitGiftAmount(gross);
  } else {
    split = await splitEarningsAmount(gross);
  }

  if (split.netCents > 0) {
    try {
      await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [
        input.userId,
      ]);
      await q(
        `update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
        [input.userId, split.netCents],
      );
    } catch {
      /* */
    }
  }

  await recordPlatformTake({
    sourceType: input.sourceType || input.mode || "earnings",
    sourceId: input.sourceId || "",
    userId: input.userId,
    split,
    note: input.note,
  });

  return split;
}

// ── Admin APIs ───────────────────────────────────────────────────

export const adminGetFeeTaxPolicyFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    return getFeeTaxPolicy();
  });

export const adminSetFeeTaxPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      platformFeeEnabled?: boolean;
      giftFeeBps?: number;
      earningsFeeBps?: number;
      feeLabel?: string;
      taxEnabled?: boolean;
      taxBps?: number;
      taxLabel?: string;
      taxOnGiftsEnabled?: boolean;
      taxOnGiftsBps?: number;
      depositFeeEnabled?: boolean;
      depositFeeBps?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         platform_fee_enabled = coalesce($1, platform_fee_enabled),
         platform_fee_gift_bps = coalesce($2, platform_fee_gift_bps),
         platform_fee_earnings_bps = coalesce($3, platform_fee_earnings_bps),
         platform_fee_label = coalesce($4, platform_fee_label),
         earnings_tax_enabled = coalesce($5, earnings_tax_enabled),
         earnings_tax_rate_bps = coalesce($6, earnings_tax_rate_bps),
         earnings_tax_label = coalesce($7, earnings_tax_label),
         tax_on_gifts_enabled = coalesce($8, tax_on_gifts_enabled),
         tax_on_gifts_bps = coalesce($9, tax_on_gifts_bps),
         deposit_fee_enabled = coalesce($10, deposit_fee_enabled),
         deposit_fee_bps = coalesce($11, deposit_fee_bps)
       where id = 1`,
      [
        data.platformFeeEnabled ?? null,
        data.giftFeeBps != null ? clampBps(num(data.giftFeeBps)) : null,
        data.earningsFeeBps != null ? clampBps(num(data.earningsFeeBps)) : null,
        data.feeLabel != null ? text(data.feeLabel).slice(0, 80) : null,
        data.taxEnabled ?? null,
        data.taxBps != null ? clampBps(num(data.taxBps)) : null,
        data.taxLabel != null ? text(data.taxLabel).slice(0, 80) : null,
        data.taxOnGiftsEnabled ?? null,
        data.taxOnGiftsBps != null ? clampBps(num(data.taxOnGiftsBps)) : null,
        data.depositFeeEnabled ?? null,
        data.depositFeeBps != null ? clampBps(num(data.depositFeeBps)) : null,
      ],
    );
    return getFeeTaxPolicy();
  });

export const adminPlatformRevenueSummaryFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    try {
      const rows = await q(
        `select
           coalesce(sum(fee_cents),0)::int as fee_total,
           coalesce(sum(tax_cents),0)::int as tax_total,
           coalesce(sum(gross_cents),0)::int as gross_total,
           coalesce(sum(net_cents),0)::int as net_total,
           count(*)::int as rows
         from platform_revenue_ledger`,
      );
      const byType = await q(
        `select source_type,
                coalesce(sum(fee_cents),0)::int as fee,
                coalesce(sum(tax_cents),0)::int as tax,
                count(*)::int as n
         from platform_revenue_ledger
         group by source_type order by fee desc`,
      );
      return {
        feeTotalCents: num(rows[0]?.fee_total),
        taxTotalCents: num(rows[0]?.tax_total),
        grossTotalCents: num(rows[0]?.gross_total),
        netToCreatorsCents: num(rows[0]?.net_total),
        events: num(rows[0]?.rows),
        byType: byType.map((r) => ({
          sourceType: text(r.source_type),
          feeCents: num(r.fee),
          taxCents: num(r.tax),
          count: num(r.n),
        })),
      };
    } catch {
      return {
        feeTotalCents: 0,
        taxTotalCents: 0,
        grossTotalCents: 0,
        netToCreatorsCents: 0,
        events: 0,
        byType: [],
      };
    }
  });


// ── Platform revenue destinations + admin withdraw anytime ────────

export const adminListPlatformDestinationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    const rows = await q(
      `select * from platform_payout_destinations where active = true order by is_default desc, sort_order, label`,
    ).catch(() => []);
    const bal = await q(
      `select coalesce(balance_cents,0) as b from float_accounts where id = 'float-platform-revenue'`,
    ).catch(() => []);
    const settings = await q(
      `select coalesce(platform_revenue_account_id,'float-platform-revenue') as acct,
              coalesce(platform_auto_deposit_enabled,true) as auto_dep,
              receiving_mpesa_till, receiving_mpesa_paybill, receiving_mpesa_paybill_account,
              receiving_mpesa_phone, receiving_bank_name, receiving_bank_account_number, receiving_paypal_email
       from site_settings where id = 1`,
    ).catch(() => []);
    const s = settings[0] || {};
    return {
      balanceCents: num(bal[0]?.b),
      autoDeposit: s.auto_dep == null ? true : flag(s.auto_dep),
      revenueAccountId: text(s.acct) || "float-platform-revenue",
      siteReceiving: {
        mpesaTill: text(s.receiving_mpesa_till),
        mpesaPaybill: text(s.receiving_mpesa_paybill),
        mpesaPaybillAccount: text(s.receiving_mpesa_paybill_account),
        mpesaPhone: text(s.receiving_mpesa_phone),
        bankName: text(s.receiving_bank_name),
        bankAccount: text(s.receiving_bank_account_number),
        paypal: text(s.receiving_paypal_email),
      },
      destinations: rows.map((r) => ({
        id: text(r.id),
        kind: text(r.kind),
        label: text(r.label),
        identifier: text(r.identifier),
        accountName: text(r.account_name),
        bankName: text(r.bank_name),
        extra: text(r.extra),
        isDefault: flag(r.is_default),
      })),
    };
  });

export const adminSavePlatformDestinationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      kind: string;
      label?: string;
      identifier: string;
      accountName?: string;
      bankName?: string;
      extra?: string;
      isDefault?: boolean;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    const kind = text(data.kind).slice(0, 40);
    const allowed = new Set([
      "mpesa_till",
      "mpesa_paybill",
      "mpesa_phone",
      "bank",
      "paypal",
      "usdt",
      "other",
    ]);
    if (!allowed.has(kind)) throw new Error("Invalid destination kind.");
    const destId = text(data.id) || id();
    if (data.isDefault) {
      await q(`update platform_payout_destinations set is_default = false`).catch(() => null);
    }
    await q(
      `insert into platform_payout_destinations
         (id, kind, label, identifier, account_name, bank_name, extra, is_default, active)
       values ($1,$2,$3,$4,$5,$6,$7,$8,true)
       on conflict (id) do update set
         kind = excluded.kind,
         label = excluded.label,
         identifier = excluded.identifier,
         account_name = excluded.account_name,
         bank_name = excluded.bank_name,
         extra = excluded.extra,
         is_default = excluded.is_default,
         active = true`,
      [
        destId,
        kind,
        text(data.label || kind).slice(0, 80),
        text(data.identifier).slice(0, 120),
        text(data.accountName).slice(0, 120),
        text(data.bankName).slice(0, 80),
        text(data.extra).slice(0, 300),
        !!data.isDefault,
      ],
    );
    return { ok: true, id: destId };
  });

export const adminSetPlatformDepositSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { autoDeposit?: boolean; revenueAccountId?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireStaff(requireUser(context));
    await q(
      `update site_settings set
         platform_auto_deposit_enabled = coalesce($1, platform_auto_deposit_enabled),
         platform_revenue_account_id = coalesce($2, platform_revenue_account_id)
       where id = 1`,
      [
        data.autoDeposit ?? null,
        data.revenueAccountId != null ? text(data.revenueAccountId).slice(0, 80) : null,
      ],
    );
    return { ok: true };
  });

/** Admin withdraws platform revenue anytime to a configured destination */
export const adminWithdrawPlatformRevenueFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      amountCents: number;
      destinationId?: string;
      /** Or inline destination if no saved id */
      kind?: string;
      identifier?: string;
      label?: string;
      note?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const staffId = requireUser(context);
    await requireStaff(staffId);
    const amount = Math.floor(num(data.amountCents));
    if (amount <= 0) throw new Error("Amount must be positive.");

    let destSnapshot: Record<string, string> = {};
    let destId = text(data.destinationId);
    if (destId) {
      const rows = await q(`select * from platform_payout_destinations where id = $1 and active = true`, [
        destId,
      ]);
      if (!rows[0]) throw new Error("Destination not found.");
      destSnapshot = {
        id: text(rows[0].id),
        kind: text(rows[0].kind),
        label: text(rows[0].label),
        identifier: text(rows[0].identifier),
        accountName: text(rows[0].account_name),
        bankName: text(rows[0].bank_name),
      };
    } else if (text(data.kind) && text(data.identifier)) {
      destSnapshot = {
        kind: text(data.kind),
        identifier: text(data.identifier),
        label: text(data.label) || text(data.kind),
      };
      destId = "";
    } else {
      const def = await q(
        `select * from platform_payout_destinations where is_default = true and active = true limit 1`,
      ).catch(() => []);
      if (!def[0]) throw new Error("Set a default payout destination (till, bank, etc.).");
      destId = text(def[0].id);
      destSnapshot = {
        id: destId,
        kind: text(def[0].kind),
        label: text(def[0].label),
        identifier: text(def[0].identifier),
      };
    }

    const acctRows = await q(
      `select coalesce(platform_revenue_account_id, 'float-platform-revenue') as acct
       from site_settings where id = 1`,
    ).catch(() => []);
    const accountId = text(acctRows[0]?.acct) || "float-platform-revenue";

    const { recordFloatMovement } = await import("./float");
    await recordFloatMovement({
      accountId,
      kind: "payout_out",
      amountCents: -amount,
      note: `Platform withdraw → ${destSnapshot.kind} ${destSnapshot.identifier}`.slice(0, 500),
      ref: `pw:${id()}`.slice(0, 120),
      actorId: staffId,
    });

    const wid = id();
    await q(
      `insert into platform_withdrawals (id, amount_cents, destination_id, destination_snapshot, status, note, actor_id)
       values ($1,$2,$3,$4,'completed',$5,$6)`,
      [
        wid,
        amount,
        destId,
        JSON.stringify(destSnapshot),
        text(data.note).slice(0, 300),
        staffId,
      ],
    ).catch(() => null);

    const bal = await q(`select balance_cents from float_accounts where id = $1`, [accountId]);
    return {
      ok: true,
      withdrawalId: wid,
      amountCents: amount,
      destination: destSnapshot,
      balanceCents: num(bal[0]?.balance_cents),
      message: `Recorded withdrawal of ${amount}¢ to ${destSnapshot.kind} ${destSnapshot.identifier}. Complete the transfer outside the system if needed.`,
    };
  });

export const adminListPlatformWithdrawalsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireStaff(requireUser(context));
    const rows = await q(
      `select * from platform_withdrawals order by created_at desc limit 50`,
    ).catch(() => []);
    return {
      withdrawals: rows.map((r) => ({
        id: text(r.id),
        amountCents: num(r.amount_cents),
        destinationId: text(r.destination_id),
        destinationSnapshot: text(r.destination_snapshot),
        status: text(r.status),
        note: text(r.note),
        actorId: text(r.actor_id),
        createdAt: text(r.created_at),
      })),
    };
  });
