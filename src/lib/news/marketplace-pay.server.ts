/**
 * Shared payment + marketplace fee for tips, paid DMs, shop, groups, invoices.
 * Platform takes marketplace_fee_bps of each sale/tip (admin configurable).
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";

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
export function newId() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

export async function getMarketplaceFeeBps(): Promise<{ enabled: boolean; bps: number }> {
  try {
    const rows = await q(
      `select coalesce(marketplace_fee_enabled, true) as e,
              coalesce(marketplace_fee_bps, platform_fee_earnings_bps, 1000) as bps
       from site_settings where id = 1`,
    );
    return {
      enabled: rows[0]?.e == null ? true : flag(rows[0].e),
      bps: Math.min(9000, Math.max(0, num(rows[0]?.bps) || 1000)),
    };
  } catch {
    return { enabled: true, bps: 1000 };
  }
}

/** Split buyer payment: platform fee + net to seller */
export async function splitMarketplace(grossCents: number) {
  const { enabled, bps } = await getMarketplaceFeeBps();
  const gross = Math.max(0, Math.round(grossCents));
  const fee = enabled && bps > 0 ? Math.floor((gross * bps) / 10000) : 0;
  return { grossCents: gross, feeCents: fee, netCents: Math.max(0, gross - fee), feeBps: enabled ? bps : 0 };
}

export type PayMethod = "wallet" | "mpesa" | "pending" | "mark_paid";

export async function resolvePayMethod(
  userId: string,
  requested?: string,
): Promise<PayMethod> {
  const m = text(requested);
  if (m === "wallet" || m === "mpesa" || m === "pending" || m === "mark_paid") return m;
  try {
    const rows = await q(
      `select coalesce(payment_method, 'mpesa') as m from profiles where user_id = $1 or id = $1 limit 1`,
      [userId],
    );
    const p = text(rows[0]?.m);
    if (p === "wallet" || p === "mpesa") return p;
  } catch {
    /* */
  }
  return "mpesa";
}

export async function resolvePhone(userId: string, phone?: string): Promise<string> {
  if (text(phone)) return text(phone).replace(/\s+/g, "");
  const rows = await q(
    `select coalesce(payment_phone, mpesa_phone, phone, '') as phone
     from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  ).catch(() => []);
  return text(rows[0]?.phone).replace(/\s+/g, "");
}

/**
 * Collect payment from buyer. Returns status paid | pending_payment | pending.
 * On paid wallet: debits buyer. On mpesa: STK push (caller stores checkout id).
 */
export async function collectPayment(input: {
  userId: string;
  amountCents: number;
  payMethod?: string;
  phone?: string;
  accountRef: string;
  description: string;
}): Promise<{
  status: "paid" | "pending_payment" | "pending";
  payMethod: PayMethod;
  checkoutRequestId?: string;
  phone?: string;
  message: string;
}> {
  const amount = Math.max(1, Math.round(input.amountCents));
  const payMethod = await resolvePayMethod(input.userId, input.payMethod);

  if (payMethod === "wallet") {
    const w = await q(`select available_cents from user_wallets where user_id = $1`, [
      input.userId,
    ]).catch(() => []);
    if (num(w[0]?.available_cents) < amount) {
      throw new Error("Insufficient wallet balance. Choose M-Pesa instead.");
    }
    await q(
      `update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`,
      [input.userId, amount],
    );
    return { status: "paid", payMethod, message: "Paid from wallet." };
  }

  if (payMethod === "mpesa") {
    const phone = await resolvePhone(input.userId, input.phone);
    if (!phone) throw new Error("Enter an M-Pesa phone number for the STK prompt.");
    const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
    const cfg = await getMpesaConfigFromSettings();
    const amountKes = Math.max(1, Math.round(amount / 100));
    const base =
      process.env.SITE_URL || process.env.VITE_SITE_URL || process.env.BETTER_AUTH_URL || "";
    const callbackUrl = `${String(base).replace(/\/$/, "")}/api/mpesa/stk-callback`;
    const result = await stkPush(
      cfg,
      phone,
      amountKes,
      input.accountRef.slice(0, 12),
      input.description.slice(0, 13),
      callbackUrl,
    );
    const checkoutRequestId = text(result.checkoutRequestId);
    if (!checkoutRequestId) throw new Error("M-Pesa STK failed. Try wallet or try again.");
    return {
      status: "pending_payment",
      payMethod,
      checkoutRequestId,
      phone,
      message: `M-Pesa prompt sent to ${phone}. Enter PIN to complete.`,
    };
  }

  if (payMethod === "mark_paid") {
    return { status: "paid", payMethod, message: "Marked paid." };
  }

  return {
    status: "pending",
    payMethod: "pending",
    message: "Order pending. Complete payment; it activates after confirmation.",
  };
}

/** Credit seller net + record platform take */
export async function payoutSeller(input: {
  sellerId: string;
  grossCents: number;
  sourceType: string;
  sourceId: string;
  note: string;
  kind?: string;
}) {
  const split = await splitMarketplace(input.grossCents);
  if (split.netCents > 0) {
    try {
      const { creditCreatorNet } = await import("./platform-fee-tax.server");
      // creditCreatorNet applies earnings fee again — for marketplace we already split.
      // Credit net directly to avoid double fee.
      await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [
        input.sellerId,
      ]);
      await q(
        `update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
        [input.sellerId, split.netCents],
      );
      await q(
        `insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
         values ($1,$2,null,$3,$4,$5,$6,'available',now())
         on conflict (ref_key) do nothing`,
        [
          newId(),
          input.sellerId,
          (input.kind || input.sourceType).slice(0, 40),
          split.netCents,
          `${input.sourceType}:${input.sourceId}`.slice(0, 120),
          `${input.note} (net)`.slice(0, 200),
        ],
      ).catch(() => null);
    } catch {
      /* */
    }
  }
  try {
    const { recordPlatformTake } = await import("./platform-fee-tax.server");
    await recordPlatformTake({
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      userId: input.sellerId,
      split: {
        grossCents: split.grossCents,
        feeCents: split.feeCents,
        taxCents: 0,
        netCents: split.netCents,
        feeBps: split.feeBps,
        taxBps: 0,
      },
      note: input.note,
    });
  } catch {
    /* */
  }
  return split;
}

/** Platform product sale (100% to platform, e.g. invoice sub, shop when no seller) */
export async function recordPlatformSale(input: {
  userId: string;
  amountCents: number;
  sourceType: string;
  sourceId: string;
  note: string;
}) {
  try {
    const { recordPlatformTake } = await import("./platform-fee-tax.server");
    await recordPlatformTake({
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      userId: input.userId,
      split: {
        grossCents: input.amountCents,
        feeCents: input.amountCents,
        taxCents: 0,
        netCents: 0,
        feeBps: 10000,
        taxBps: 0,
      },
      note: input.note,
    });
  } catch {
    /* */
  }
}
