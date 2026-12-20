/**
 * Money Lockers wallet — secure posting path.
 * - Deposits stay pending until provider-verified (STK callback) or admin-verified.
 * - Client paymentRef is evidence only, never proof of payment.
 * - Credits, transfers and withdrawals use conditional updates / withTransaction.
 */
import { randomBytes } from "node:crypto";
import { getSql, withTransaction, type Sql } from "@/lib/db";
import {
  getSavingsSettings,
  listSavingsProducts,
  requireFinanceAdmin,
} from "@/lib/news/savings";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function id() {
  return randomBytes(12).toString("hex");
}

async function q<T = Record<string, any>>(sqlText: string, params: unknown[] = [], sql?: Sql): Promise<T[]> {
  if (sql) return sql.query<T>(sqlText, params);
  const db = await getSql();
  return db.query<T>(sqlText, params);
}

function requireUser(context: unknown) {
  const c = context as { userId?: string; user?: { id?: string } };
  const userId = text(c?.userId || c?.user?.id);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function financeAudit(input: {
  actorUserId: string;
  action: string;
  targetType: string;
  targetId: string;
  before?: unknown;
  after?: unknown;
  reason?: string;
  correlationId?: string;
  sql?: Sql;
}) {
  await q(
    `insert into finance_audit_log (id, actor_user_id, action, target_type, target_id, before_json, after_json, reason, correlation_id)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      id(),
      input.actorUserId,
      input.action.slice(0, 80),
      input.targetType.slice(0, 40),
      input.targetId.slice(0, 80),
      JSON.stringify(input.before || {}).slice(0, 4000),
      JSON.stringify(input.after || {}).slice(0, 4000),
      text(input.reason).slice(0, 500),
      text(input.correlationId).slice(0, 80),
    ],
    input.sql,
  );
}

async function ensureWallet(userId: string, currency = "KES", sql?: Sql) {
  await q(
    `insert into savings_wallets (user_id, balance_cents, locked_cents, currency)
     values ($1, 0, 0, $2)
     on conflict (user_id) do nothing`,
    [userId, currency],
    sql,
  );
  const rows = await q(`select * from savings_wallets where user_id = $1`, [userId], sql);
  return rows[0];
}

async function postLedger(
  input: {
    userId: string;
    kind: string;
    amountCents: number;
    balanceAfter: number;
    currency?: string;
    status?: string;
    refType?: string;
    refId?: string;
    productId?: string;
    accountId?: string;
    note?: string;
    meta?: Record<string, unknown>;
  },
  sql?: Sql,
) {
  await q(
    `insert into savings_wallet_ledger
     (id, user_id, kind, amount_cents, balance_after_cents, currency, status, ref_type, ref_id, product_id, account_id, note, meta_json)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      id(),
      input.userId,
      input.kind,
      input.amountCents,
      input.balanceAfter,
      input.currency || "KES",
      input.status || "posted",
      input.refType || "",
      input.refId || "",
      input.productId || "",
      input.accountId || "",
      text(input.note).slice(0, 400),
      JSON.stringify(input.meta || {}),
    ],
    sql,
  );
}

export async function getSavingsWalletFn({ context }: { context: unknown }) {
  const userId = requireUser(context);
  const settings = await getSavingsSettings().catch(() => null);
  const wallet = await ensureWallet(userId, settings?.currency || "KES");
  const ledger = await q(
    `select * from savings_wallet_ledger where user_id = $1 order by created_at desc limit 40`,
    [userId],
  );
  const deposits = await q(
    `select * from savings_wallet_deposits where user_id = $1 order by created_at desc limit 30`,
    [userId],
  );
  const withdrawals = await q(
    `select * from savings_wallet_withdrawals where user_id = $1 order by created_at desc limit 30`,
    [userId],
  ).catch(() => []);
  const products = settings?.enabled ? await listSavingsProducts(true).catch(() => []) : [];
  return {
    wallet: {
      balanceCents: num(wallet?.balance_cents),
      lockedCents: num(wallet?.locked_cents),
      reservedCents: num(wallet?.reserved_cents),
      currency: text(wallet?.currency) || "KES",
    },
    policy: {
      walletEnabled: settings?.walletEnabled !== false,
      withdrawEnabled: !!settings?.walletWithdrawEnabled,
      depositWithdrawable: !!settings?.walletDepositWithdrawable,
      autoCreditOnStk: settings?.autoCreditOnStk !== false,
      autoCreditOnVerify: settings?.autoCreditOnVerify !== false,
      minDepositCents: settings?.minDepositCents || 1000,
      minWalletWithdrawCents: settings?.minWalletWithdrawCents || 10000,
      walletWithdrawFeeCents: settings?.walletWithdrawFeeCents || 0,
      currency: settings?.currency || "KES",
      currentTermsVersion: settings?.currentTermsVersion || "1",
    },
    ledger,
    deposits,
    withdrawals,
    products,
  };
}

/**
 * Start a deposit intent. Never marks paid from client paymentRef.
 * STK stores checkout IDs; manual refs stay pending_verification for admin.
 */
export async function initiateSavingsWalletDepositFn({
  data,
  context,
}: {
  data: {
    amountCents: number;
    method: string;
    phone?: string;
    destination?: "wallet" | "lock";
    productId?: string;
    accountId?: string;
    paymentRef?: string;
  };
  context: unknown;
}) {
  const userId = requireUser(context);
  const settings = await getSavingsSettings();
  if (!settings.enabled) throw new Error("Savings are not open.");
  if (settings.walletEnabled === false) throw new Error("Wallet deposits are disabled.");

  const amount = Math.round(num(data.amountCents));
  if (!Number.isInteger(amount) || amount < (settings.minDepositCents || 1000)) {
    throw new Error(
      `Minimum deposit is ${((settings.minDepositCents || 1000) / 100).toFixed(2)} ${settings.currency}.`,
    );
  }
  const method = text(data.method).slice(0, 30) || "mpesa_stk";
  const destination = data.destination === "lock" ? "lock" : "wallet";
  if (destination === "lock" && !text(data.productId) && !text(data.accountId)) {
    throw new Error("Select a lock product or account for this deposit.");
  }

  await ensureWallet(userId, settings.currency);
  const depositId = crypto.randomUUID();
  const phone = text(data.phone).slice(0, 32);
  // Customer-supplied ref is claim only — stored but does not change status to paid
  const claimRef = text(data.paymentRef).slice(0, 80);
  const isStk = method.includes("stk") || method.includes("prompt");

  await q(
    `insert into savings_wallet_deposits
     (id, user_id, amount_cents, expected_amount_cents, currency, method, phone, payment_ref,
      destination, product_id, account_id, status)
     values ($1,$2,$3,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      depositId,
      userId,
      amount,
      settings.currency,
      method,
      phone,
      claimRef,
      destination,
      text(data.productId),
      text(data.accountId),
      isStk ? "stk_sent" : claimRef ? "pending_verification" : "pending",
    ],
  );

  let stk: { checkoutRequestId?: string; merchantRequestId?: string } | null = null;
  if (isStk && phone) {
    try {
      const { stkPush, getMpesaConfigFromSettings } = await import("@/lib/news/mpesa");
      const cfg = await getMpesaConfigFromSettings();
      const origin =
        (typeof process !== "undefined" && process.env.PUBLIC_APP_URL) ||
        (typeof process !== "undefined" && process.env.APP_URL) ||
        "";
      const callbackUrl = `${String(origin).replace(/\/$/, "")}/api/mpesa/stk-callback`;
      const res = await stkPush(
        cfg,
        phone,
        Math.max(1, Math.round(amount / 100)),
        `SAVE${depositId.replace(/-/g, "").slice(0, 8)}`,
        "Wallet deposit",
        callbackUrl || "https://example.com/api/mpesa/stk-callback",
      );
      stk = {
        checkoutRequestId: res.checkoutRequestId,
        merchantRequestId: res.merchantRequestId,
      };
      if (res.checkoutRequestId) {
        await q(
          `update savings_wallet_deposits set
             checkout_request_id = $2,
             merchant_request_id = $3,
             status = 'stk_sent',
             updated_at = now()
           where id = $1`,
          [depositId, res.checkoutRequestId, res.merchantRequestId || ""],
        );
      }
    } catch (e: any) {
      await q(
        `update savings_wallet_deposits set status = 'pending', admin_note = $2, updated_at = now() where id = $1`,
        [depositId, text(e?.message || "STK init failed").slice(0, 300)],
      );
    }
  }

  return {
    depositId,
    status: isStk ? "stk_sent" : claimRef ? "pending_verification" : "pending",
    message: isStk
      ? "STK Push initiated when configured. Complete the prompt on your phone. Funds credit only after verified payment."
      : "Deposit recorded as pending verification. A client reference is not proof of payment.",
    stk,
  };
}

/**
 * Provider-confirmed STK for wallet deposits — exact checkout match + amount.
 * Called from stk-callback. Does not credit unless autoCreditOnStk and verified.
 */
export async function handleSavingsWalletStkCallback(input: {
  checkoutRequestId: string;
  merchantRequestId?: string;
  resultCode: number;
  amountKes: number;
  mpesaReceipt: string;
  phone?: string;
  raw?: string;
}) {
  const checkoutId = text(input.checkoutRequestId);
  if (!checkoutId) return { ok: false, reason: "missing_checkout" };

  const rows = await q(
    `select * from savings_wallet_deposits where checkout_request_id = $1 limit 1`,
    [checkoutId],
  );
  let d = rows[0];
  if (!d && input.merchantRequestId) {
    const byM = await q(
      `select * from savings_wallet_deposits
       where merchant_request_id = $1 and status in ('pending','stk_sent')
       order by created_at desc limit 1`,
      [text(input.merchantRequestId)],
    );
    d = byM[0];
    if (d && checkoutId) {
      await q(
        `update savings_wallet_deposits set checkout_request_id = $2 where id = $1 and (checkout_request_id = '' or checkout_request_id is null)`,
        [d.id, checkoutId],
      );
    }
  }
  if (!d) return { ok: false, reason: "unknown_wallet_checkout" };

  if (input.resultCode !== 0) {
    await q(
      `update savings_wallet_deposits set status = 'failed', admin_note = $2, updated_at = now()
       where id = $1 and status in ('pending','stk_sent')`,
      [d.id, `STK ResultCode ${input.resultCode}`.slice(0, 300)],
    );
    return { ok: false, reason: "stk_failed", depositId: text(d.id) };
  }

  const expectedCents = num(d.expected_amount_cents ?? d.amount_cents);
  const gotCents = Math.round(num(input.amountKes) * 100);
  if (expectedCents > 0 && gotCents !== expectedCents) {
    await q(
      `update savings_wallet_deposits set status = 'review_required',
         review_reason = $2, verified_amount_cents = $3, mpesa_receipt = $4, updated_at = now()
       where id = $1`,
      [d.id, `amount_mismatch expected=${expectedCents} got=${gotCents}`, gotCents, text(input.mpesaReceipt).slice(0, 80)],
    );
    return { ok: false, reason: "amount_mismatch", depositId: text(d.id) };
  }

  const expectedPhone = text(d.phone).replace(/\D/g, "").replace(/^0/, "254");
  const gotPhone = text(input.phone).replace(/\D/g, "").replace(/^0/, "254");
  if (expectedPhone && gotPhone && expectedPhone !== gotPhone) {
    await q(
      `update savings_wallet_deposits set status = 'review_required',
         review_reason = $2, mpesa_receipt = $3, updated_at = now()
       where id = $1`,
      [d.id, `phone_mismatch`, text(input.mpesaReceipt).slice(0, 80)],
    );
    return { ok: false, reason: "phone_mismatch", depositId: text(d.id) };
  }

  // Claim provider_confirmed exactly once
  const claimed = await q(
    `update savings_wallet_deposits set
       status = 'provider_confirmed',
       mpesa_receipt = $2,
       verified_amount_cents = $3,
       provider_confirmed_at = now(),
       verification_source = 'stk_callback',
       updated_at = now()
     where id = $1 and status in ('pending','stk_sent','pending_verification')
     returning *`,
    [d.id, text(input.mpesaReceipt).slice(0, 80), gotCents],
  );
  if (!claimed[0]) {
    if (text(d.status) === "credited") return { ok: true, duplicate: true, depositId: text(d.id) };
    return { ok: false, reason: "not_claimable", depositId: text(d.id) };
  }

  const settings = await getSavingsSettings();
  if (settings.autoCreditOnStk !== false) {
    return creditSavingsWalletDeposit({
      depositId: text(d.id),
      adminNote: "Auto-credit after provider-confirmed STK",
      actorUserId: "system:stk-callback",
    });
  }
  return { ok: true, status: "provider_confirmed", depositId: text(d.id) };
}

/**
 * Credit only provider_confirmed or admin-verified deposits.
 * Atomic via withTransaction + conditional status claim.
 */
export async function creditSavingsWalletDeposit(input: {
  depositId: string;
  adminNote?: string;
  actorUserId?: string;
}) {
  return withTransaction(async (sql) => {
    const rows = await q(`select * from savings_wallet_deposits where id = $1 for update`, [input.depositId], sql).catch(
      async () => q(`select * from savings_wallet_deposits where id = $1`, [input.depositId], sql),
    );
    const d = rows[0];
    if (!d) throw new Error("Deposit not found.");
    if (text(d.status) === "credited") return { ok: true, status: "credited", duplicate: true };

    const eligible = ["provider_confirmed", "verified"];
    if (!eligible.includes(text(d.status))) {
      throw new Error(
        `Cannot credit deposit in status ${d.status}. Requires provider_confirmed or admin verified.`,
      );
    }

    const claimed = await q(
      `update savings_wallet_deposits set status = 'credited', credited_at = now(),
         admin_note = coalesce(nullif($2,''), admin_note), updated_at = now()
       where id = $1 and status in ('provider_confirmed','verified')
       returning *`,
      [input.depositId, text(input.adminNote).slice(0, 400)],
      sql,
    );
    if (!claimed[0]) return { ok: true, status: "credited", duplicate: true };

    const userId = text(d.user_id);
    const amount = num(d.amount_cents);
    const destination = text(d.destination) === "lock" ? "lock" : "wallet";
    await ensureWallet(userId, text(d.currency) || "KES", sql);

    if (destination === "wallet") {
      const updated = await q(
        `update savings_wallets set balance_cents = balance_cents + $2, updated_at = now()
         where user_id = $1 returning balance_cents`,
        [userId, amount],
        sql,
      );
      await postLedger(
        {
          userId,
          kind: "deposit",
          amountCents: amount,
          balanceAfter: num(updated[0]?.balance_cents),
          currency: text(d.currency) || "KES",
          refType: "wallet_deposit",
          refId: text(d.id),
          note: "Wallet deposit credit",
          meta: { verification_source: text(d.verification_source) },
        },
        sql,
      );
    } else {
      // Lock destination: increase locked_cents; principal posting deferred to savings deposit link
      const updated = await q(
        `update savings_wallets set locked_cents = locked_cents + $2, updated_at = now()
         where user_id = $1 returning balance_cents, locked_cents`,
        [userId, amount],
        sql,
      );
      await postLedger(
        {
          userId,
          kind: "lock_credit",
          amountCents: amount,
          balanceAfter: num(updated[0]?.balance_cents),
          currency: text(d.currency) || "KES",
          refType: "wallet_deposit",
          refId: text(d.id),
          productId: text(d.product_id),
          accountId: text(d.account_id),
          note: "Lock destination credit from verified deposit",
        },
        sql,
      );
    }

    await financeAudit({
      actorUserId: input.actorUserId || "system",
      action: "wallet_deposit_credit",
      targetType: "savings_wallet_deposit",
      targetId: text(d.id),
      after: { amount, destination, status: "credited" },
      sql,
    });

    return { ok: true, status: "credited", destination };
  });
}

/** Admin verifies manual/pending deposit with evidence — then may credit. */
export async function adminVerifyWalletDeposit(input: {
  depositId: string;
  adminUserId: string;
  amountCents?: number;
  providerRef?: string;
  note?: string;
  creditNow?: boolean;
}) {
  await requireFinanceAdmin(input.adminUserId);

  const verification = await withTransaction(async (sql) => {
    const rows = await q(
      `select * from savings_wallet_deposits where id = $1 for update`,
      [input.depositId],
      sql,
    );
    const d = rows[0];
    if (!d) throw new Error("Deposit not found.");
    if (["credited", "cancelled", "failed"].includes(text(d.status))) {
      throw new Error(`Deposit already ${d.status}.`);
    }

    const expected = num(d.expected_amount_cents ?? d.amount_cents);
    if (input.amountCents != null && Math.round(num(input.amountCents)) !== expected) {
      await q(
        `update savings_wallet_deposits set status = 'review_required',
           review_reason = $2, updated_at = now() where id = $1`,
        [input.depositId, `admin_amount_mismatch expected=${expected} got=${input.amountCents}`],
        sql,
      );
      return { amountMismatch: true };
    }

    const ref = text(input.providerRef || d.payment_ref).slice(0, 80);
    await q(
      `update savings_wallet_deposits set
         status = 'verified',
         verification_source = 'admin_manual',
         verifier_user_id = $2,
         mpesa_receipt = coalesce(nullif($3,''), mpesa_receipt),
         verified_at = now(),
         admin_note = $4,
         updated_at = now()
       where id = $1`,
      [input.depositId, input.adminUserId, ref, text(input.note).slice(0, 400)],
      sql,
    );

    await financeAudit({
      actorUserId: input.adminUserId,
      action: "wallet_deposit_admin_verify",
      targetType: "savings_wallet_deposit",
      targetId: input.depositId,
      reason: input.note,
      after: { status: "verified", providerRef: ref },
      sql,
    });

    return { amountMismatch: false };
  });

  if (verification.amountMismatch) {
    throw new Error("Amount does not match expected deposit. Flagged for review.");
  }

  const settings = await getSavingsSettings();
  if (input.creditNow !== false && settings.autoCreditOnVerify !== false) {
    return creditSavingsWalletDeposit({
      depositId: input.depositId,
      adminNote: input.note,
      actorUserId: input.adminUserId,
    });
  }
  return { ok: true, status: "verified" };
}

/** Atomic wallet → lock transfer with ownership checks. */
export async function transferWalletToLockFn({
  data,
  context,
}: {
  data: { amountCents: number; productId?: string; accountId?: string };
  context: unknown;
}) {
  const userId = requireUser(context);
  const settings = await getSavingsSettings();
  if (!settings.enabled || settings.walletEnabled === false) throw new Error("Wallet not available.");
  const amount = Math.round(num(data.amountCents));
  if (!Number.isInteger(amount) || amount <= 0) throw new Error("Invalid amount.");

  return withTransaction(async (sql) => {
    await ensureWallet(userId, settings.currency, sql);
    const debited = await q(
      `update savings_wallets set balance_cents = balance_cents - $2, locked_cents = locked_cents + $2, updated_at = now()
       where user_id = $1 and balance_cents >= $2
       returning balance_cents, locked_cents`,
      [userId, amount],
      sql,
    );
    if (!debited[0]) throw new Error("Insufficient available balance.");

    const transferId = id();
    await postLedger(
      {
        userId,
        kind: "transfer_to_lock",
        amountCents: -amount,
        balanceAfter: num(debited[0].balance_cents),
        refType: "transfer",
        refId: transferId,
        productId: text(data.productId),
        accountId: text(data.accountId),
        note: "Wallet to lock transfer",
      },
      sql,
    );

    await financeAudit({
      actorUserId: userId,
      action: "wallet_transfer_to_lock",
      targetType: "savings_wallet_transfer",
      targetId: transferId,
      before: {
        balanceCents: num(debited[0].balance_cents) + amount,
        lockedCents: num(debited[0].locked_cents) - amount,
      },
      after: {
        balanceCents: num(debited[0].balance_cents),
        lockedCents: num(debited[0].locked_cents),
        amountCents: amount,
      },
      sql,
    });

    return {
      ok: true,
      transferId,
      balanceCents: num(debited[0].balance_cents),
      lockedCents: num(debited[0].locked_cents),
    };
  });
}

/** Request wallet withdrawal — reserves funds, creates withdrawal record. */
export async function requestSavingsWalletWithdrawFn({
  data,
  context,
}: {
  data: { amountCents: number; destination?: string };
  context: unknown;
}) {
  const userId = requireUser(context);
  const settings = await getSavingsSettings();
  if (!settings.walletWithdrawEnabled) throw new Error("Wallet withdrawals are disabled.");
  if (!settings.walletDepositWithdrawable) {
    throw new Error("Wallet deposits are not withdrawable under current policy.");
  }
  const amount = Math.round(num(data.amountCents));
  const minW = settings.minWalletWithdrawCents || 10000;
  if (!Number.isInteger(amount) || amount < minW) {
    throw new Error(`Minimum withdrawal is ${(minW / 100).toFixed(2)} ${settings.currency}.`);
  }
  const fee = settings.walletWithdrawFeeCents || 0;
  const dest = text(data.destination).slice(0, 120);

  return withTransaction(async (sql) => {
    await ensureWallet(userId, settings.currency, sql);
    const reserved = await q(
      `update savings_wallets set
         balance_cents = balance_cents - $2,
         reserved_cents = coalesce(reserved_cents,0) + $2,
         updated_at = now()
       where user_id = $1 and balance_cents >= $2
       returning balance_cents, reserved_cents`,
      [userId, amount],
      sql,
    );
    if (!reserved[0]) throw new Error("Insufficient available balance.");

    const wid = crypto.randomUUID();
    await q(
      `insert into savings_wallet_withdrawals
       (id, user_id, amount_cents, fee_cents, currency, destination, method, status)
       values ($1,$2,$3,$4,$5,$6,'mpesa','pending')`,
      [wid, userId, amount, fee, settings.currency, dest],
      sql,
    );
    await postLedger(
      {
        userId,
        kind: "withdraw_hold",
        amountCents: -amount,
        balanceAfter: num(reserved[0].balance_cents),
        status: "pending",
        refType: "wallet_withdrawal",
        refId: wid,
        note: "Withdrawal hold",
      },
      sql,
    );

    await financeAudit({
      actorUserId: userId,
      action: "wallet_withdrawal_requested",
      targetType: "savings_wallet_withdrawal",
      targetId: wid,
      before: {
        balanceCents: num(reserved[0].balance_cents) + amount,
        reservedCents: num(reserved[0].reserved_cents) - amount,
      },
      after: {
        balanceCents: num(reserved[0].balance_cents),
        reservedCents: num(reserved[0].reserved_cents),
        amountCents: amount,
        feeCents: fee,
        destination: dest,
        status: "pending",
      },
      sql,
    });

    return { id: wid, status: "pending", amountCents: amount, feeCents: fee };
  });
}

export async function adminListSavingsWalletDepositsFn({ context }: { context: unknown }) {
  const userId = requireUser(context);
  await requireFinanceAdmin(userId);
  return q(
    `select * from savings_wallet_deposits
     where status in ('pending','stk_sent','pending_verification','provider_confirmed','verified','review_required')
     order by created_at desc limit 100`,
  );
}

export async function adminListSavingsWalletWithdrawalsFn({ context }: { context: unknown }) {
  const userId = requireUser(context);
  await requireFinanceAdmin(userId);
  return q(`select * from savings_wallet_withdrawals order by created_at desc limit 100`).catch(() => []);
}

/** Admin credit — requires finance admin; deposit must already be verified/provider_confirmed. */
export async function adminCreditSavingsWalletDepositFn({
  data,
  context,
}: {
  data: { depositId: string; adminNote?: string };
  context: unknown;
}) {
  const userId = requireUser(context);
  await requireFinanceAdmin(userId);
  return creditSavingsWalletDeposit({
    depositId: data.depositId,
    adminNote: data.adminNote,
    actorUserId: userId,
  });
}

export async function adminVerifyWalletDepositFn({
  data,
  context,
}: {
  data: { depositId: string; providerRef?: string; note?: string; amountCents?: number; creditNow?: boolean };
  context: unknown;
}) {
  const userId = requireUser(context);
  return adminVerifyWalletDeposit({
    depositId: data.depositId,
    adminUserId: userId,
    providerRef: data.providerRef,
    note: data.note,
    amountCents: data.amountCents,
    creditNow: data.creditNow,
  });
}

/** Approve pending withdrawal (does not pay yet). */
export async function adminResolveWalletWithdrawalFn({
  data,
  context,
}: {
  data: { withdrawalId: string; action: "approve" | "reject" | "mark_paid"; note?: string; providerRef?: string };
  context: unknown;
}) {
  const adminId = requireUser(context);
  await requireFinanceAdmin(adminId);
  const action = data.action;

  return withTransaction(async (sql) => {
    const rows = await q(`select * from savings_wallet_withdrawals where id = $1 for update`, [data.withdrawalId], sql);
    const w = rows[0];
    if (!w) throw new Error("Withdrawal not found.");
    const status = text(w.status);

    if (action === "approve") {
      if (status !== "pending") throw new Error(`Cannot approve from status ${status}.`);
      const updated = await q(
        `update savings_wallet_withdrawals set status = 'approved', approved_at = now(), approved_by = $2,
           admin_note = $3, updated_at = now()
         where id = $1 and status = 'pending' returning *`,
        [data.withdrawalId, adminId, text(data.note).slice(0, 400)],
        sql,
      );
      if (!updated[0]) throw new Error("Approval failed.");

      await financeAudit({
        actorUserId: adminId,
        action: "wallet_withdrawal_approved",
        targetType: "savings_wallet_withdrawal",
        targetId: text(w.id),
        before: { status },
        after: {
          status: "approved",
          adminNote: text(data.note).slice(0, 400),
        },
        sql,
      });

      return { ok: true, status: "approved" };
    }

    if (action === "reject") {
      if (!["pending", "approved", "processing"].includes(status)) {
        throw new Error(`Cannot reject from status ${status}.`);
      }
      const updated = await q(
        `update savings_wallet_withdrawals set status = 'rejected', rejected_at = now(),
           admin_note = $2, updated_at = now()
         where id = $1 and status in ('pending','approved','processing') returning *`,
        [data.withdrawalId, text(data.note).slice(0, 400)],
        sql,
      );
      if (!updated[0]) throw new Error("Reject failed.");

      const amount = num(w.amount_cents);
      const wallet = await q(
        `update savings_wallets set
           balance_cents = balance_cents + $2,
           reserved_cents = coalesce(reserved_cents, 0) - $2,
           updated_at = now()
         where user_id = $1 and coalesce(reserved_cents, 0) >= $2
         returning balance_cents, reserved_cents`,
        [text(w.user_id), amount],
        sql,
      );
      if (!wallet[0]) {
        throw new Error("Cannot release withdrawal: wallet missing or reserved balance insufficient.");
      }

      await postLedger(
        {
          userId: text(w.user_id),
          kind: "withdraw_release",
          amountCents: amount,
          balanceAfter: num(wallet[0].balance_cents),
          refType: "wallet_withdrawal",
          refId: text(w.id),
          note: "Withdrawal rejected — funds released",
        },
        sql,
      );

      await financeAudit({
        actorUserId: adminId,
        action: "wallet_withdrawal_rejected",
        targetType: "savings_wallet_withdrawal",
        targetId: text(w.id),
        before: {
          status,
          balanceCents: num(wallet[0].balance_cents) - amount,
          reservedCents: num(wallet[0].reserved_cents) + amount,
        },
        after: {
          status: "rejected",
          balanceCents: num(wallet[0].balance_cents),
          reservedCents: num(wallet[0].reserved_cents),
          amountCents: amount,
          adminNote: text(data.note).slice(0, 400),
        },
        sql,
      });

      return { ok: true, status: "rejected" };
    }

    if (action === "mark_paid") {
      if (!["approved", "processing"].includes(status)) {
        throw new Error(`Cannot mark paid from status ${status}.`);
      }

      const pref = text(data.providerRef).slice(0, 80);
      const note = text(data.note).slice(0, 400);
      const amount = num(w.amount_cents);

      const updated = await q(
        `update savings_wallet_withdrawals set status = 'paid', paid_at = now(),
           provider_ref = $2, admin_note = $3, updated_at = now()
         where id = $1 and status in ('approved','processing') returning *`,
        [data.withdrawalId, pref, note],
        sql,
      );
      if (!updated[0]) throw new Error("Marking withdrawal paid failed.");

      const wallet = await q(
        `update savings_wallets set
           reserved_cents = coalesce(reserved_cents, 0) - $2,
           updated_at = now()
         where user_id = $1 and coalesce(reserved_cents, 0) >= $2
         returning balance_cents, reserved_cents`,
        [text(w.user_id), amount],
        sql,
      );
      if (!wallet[0]) {
        throw new Error("Cannot mark withdrawal paid: wallet missing or reserved balance insufficient.");
      }

      await financeAudit({
        actorUserId: adminId,
        action: "wallet_withdrawal_paid",
        targetType: "savings_wallet_withdrawal",
        targetId: text(w.id),
        before: {
          status,
          reservedCents: num(wallet[0].reserved_cents) + amount,
        },
        after: {
          status: "paid",
          reservedCents: num(wallet[0].reserved_cents),
          amountCents: amount,
          providerRef: pref,
          adminNote: note,
        },
        sql,
      });

      return { ok: true, status: "paid" };
    }

    throw new Error("Unknown action.");
  });
}

/** Submit B2C for an approved wallet withdrawal. */
function siteBaseUrl() {
  return (
    (typeof process !== "undefined" && (process.env.SITE_URL || process.env.PUBLIC_APP_URL || process.env.BETTER_AUTH_URL)) ||
    ""
  ).replace(/\/$/, "");
}

/** Submit B2C for an approved wallet withdrawal. Uses separate ResultURL and QueueTimeOutURL. */
export async function submitWalletWithdrawalB2c(input: {
  withdrawalId: string;
  adminUserId: string;
  resultUrl?: string;
  timeoutUrl?: string;
}) {
  await requireFinanceAdmin(input.adminUserId);
  const base = siteBaseUrl();
  const resultUrl = input.resultUrl || (base ? `${base}/api/mpesa/b2c-callback` : "");
  const timeoutUrl = input.timeoutUrl || (base ? `${base}/api/mpesa/b2c-timeout` : "");
  if (!resultUrl || !timeoutUrl) {
    throw new Error("Configure SITE_URL (or pass resultUrl and timeoutUrl) for B2C callbacks.");
  }
  const rows = await q(`select * from savings_wallet_withdrawals where id = $1`, [input.withdrawalId]);
  const w = rows[0];
  if (!w) throw new Error("Withdrawal not found.");
  if (text(w.status) !== "approved") throw new Error(`Must be approved; current status ${w.status}.`);
  const phone = text(w.destination);
  if (!phone) throw new Error("Missing destination phone.");
  const amountKes = Math.max(1, Math.round(num(w.amount_cents) / 100));

  const { b2cPayout, getMpesaConfigFromSettings } = await import("@/lib/news/mpesa");
  const cfg = await getMpesaConfigFromSettings();
  await q(
    `update savings_wallet_withdrawals set status = 'processing', processing_at = now(), updated_at = now()
     where id = $1 and status = 'approved'`,
    [input.withdrawalId],
  );
  try {
    const res = await b2cPayout(
      cfg,
      phone,
      amountKes,
      `Wallet WD ${input.withdrawalId.slice(0, 8)}`,
      resultUrl,
      timeoutUrl,
    );
    await q(
      `update savings_wallet_withdrawals set
         conversation_id = $2,
         originator_conversation_id = $3,
         updated_at = now()
       where id = $1`,
      [input.withdrawalId, res.conversationId || "", res.originatorConversationId || ""],
    );
    return { ok: true, status: "processing", conversationId: res.conversationId };
  } catch (e: any) {
    await q(
      `update savings_wallet_withdrawals set status = 'failed', failed_at = now(),
         admin_note = $2, updated_at = now() where id = $1`,
      [input.withdrawalId, text(e?.message || "B2C submit failed").slice(0, 400)],
    );
    throw e;
  }
}

/**
 * Correlate B2C result/timeout to wallet withdrawal by conversation IDs.
 * Success finalizes reserved debit; failure releases once; timeout leaves reserved.
 */
export async function handleWalletWithdrawalB2cResult(input: {
  conversationId?: string;
  originatorConversationId?: string;
  resultCode: number;
  transactionId?: string;
  resultDesc?: string;
  isTimeout?: boolean;
}) {
  const conv = text(input.conversationId).trim();
  const orig = text(input.originatorConversationId).trim();
  if (!conv && !orig) return { ok: false, reason: "missing_correlation" };

  const rows = await q(
    `select * from savings_wallet_withdrawals
     where (length($1) > 0 and conversation_id = $1)
        or (length($2) > 0 and originator_conversation_id = $2)
     order by created_at desc limit 1`,
    [conv, orig],
  );
  const w = rows[0];
  if (!w) return { ok: false, reason: "unknown_withdrawal" };

  if (text(w.status) === "paid") return { ok: true, duplicate: true, withdrawalId: text(w.id) };
  if (text(w.status) === "rejected" || text(w.status) === "reversed") {
    return { ok: false, reason: "terminal_state", status: text(w.status) };
  }

  if (input.isTimeout) {
    await q(
      `update savings_wallet_withdrawals set status = 'processing',
         admin_note = $2, updated_at = now()
       where id = $1 and status in ('processing','approved')`,
      [w.id, `B2C timeout — outcome unknown; ${text(input.resultDesc)}`.slice(0, 400)],
    );
    return { ok: true, status: "unknown", withdrawalId: text(w.id) };
  }

  if (input.resultCode === 0) {
    return withTransaction(async (sql) => {
      const claimed = await q(
        `update savings_wallet_withdrawals set status = 'paid', paid_at = now(),
           provider_ref = $2, updated_at = now()
         where id = $1 and status in ('processing','approved')
         returning *`,
        [w.id, text(input.transactionId).slice(0, 80)],
        sql,
      );
      if (!claimed[0]) return { ok: true, duplicate: true, withdrawalId: text(w.id) };
      await q(
        `update savings_wallets set
           reserved_cents = greatest(0, coalesce(reserved_cents,0) - $2),
           updated_at = now()
         where user_id = $1`,
        [text(w.user_id), num(w.amount_cents)],
        sql,
      );
      // Record the settled withdrawal with the wallet's real balance, inside this transaction.
      const afterSettle: any = (await q(
        `select balance_cents from savings_wallets where user_id = $1`,
        [text(w.user_id)],
        sql,
      ))[0] || {};
      await postLedger(
        {
          userId: text(w.user_id),
          kind: "withdraw_paid",
          amountCents: -num(w.amount_cents),
          balanceAfter: num(afterSettle.balance_cents),
          refType: "withdrawal",
          refId: text(w.id),
          note: "B2C withdrawal paid",
        },
        sql,
      );
      return { ok: true, status: "paid", withdrawalId: text(w.id) };
    });
  }

  // Confirmed failure — release reservation once
  return withTransaction(async (sql) => {
    const claimed = await q(
      `update savings_wallet_withdrawals set status = 'failed', failed_at = now(),
         admin_note = $2, updated_at = now()
       where id = $1 and status in ('processing','approved')
       returning *`,
      [w.id, `B2C fail ${input.resultCode}: ${text(input.resultDesc)}`.slice(0, 400)],
      sql,
    );
    if (!claimed[0]) return { ok: true, duplicate: true, withdrawalId: text(w.id) };
    await q(
      `update savings_wallets set
         balance_cents = balance_cents + $2,
         reserved_cents = greatest(0, coalesce(reserved_cents,0) - $2),
         updated_at = now()
       where user_id = $1`,
      [text(w.user_id), num(w.amount_cents)],
      sql,
    );
    return { ok: true, status: "failed", withdrawalId: text(w.id) };
  });
}
