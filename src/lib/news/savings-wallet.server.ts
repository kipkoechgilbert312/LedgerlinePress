/**
 * Money Lockers wallet:
 * - Deposit via STK / preferred method → platform (admin) receives
 * - After verify → credit wallet OR selected lock product
 * - Transfer wallet → lock product
 * - Wallet deposits not withdrawable until lock matures (admin can enable)
 */
import { randomBytes } from "node:crypto";
import { getSql } from "@/lib/db";
import { createSavingsDeposit, getSavingsSettings, listSavingsProducts } from "@/lib/news/savings";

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

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

function requireUser(context: unknown) {
  const c = context as { userId?: string; user?: { id?: string } };
  const userId = text(c?.userId || c?.user?.id);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function ensureWallet(userId: string, currency = "KES") {
  await q(
    `insert into savings_wallets (user_id, balance_cents, locked_cents, currency)
     values ($1, 0, 0, $2)
     on conflict (user_id) do nothing`,
    [userId, currency],
  );
  const rows = await q(`select * from savings_wallets where user_id = $1`, [userId]);
  return rows[0];
}

async function postLedger(input: {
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
}) {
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
  const products = settings?.enabled ? await listSavingsProducts(true).catch(() => []) : [];
  return {
    wallet: {
      balanceCents: num(wallet?.balance_cents),
      lockedCents: num(wallet?.locked_cents),
      currency: text(wallet?.currency) || "KES",
    },
    policy: {
      walletEnabled: (settings as any)?.wallet_enabled !== false && (settings as any)?.walletEnabled !== false,
      withdrawEnabled: !!(settings as any)?.wallet_withdraw_enabled || !!(settings as any)?.walletWithdrawEnabled,
      depositWithdrawable: !!(settings as any)?.wallet_deposit_withdrawable || !!(settings as any)?.walletDepositWithdrawable,
      autoCreditOnStk: (settings as any)?.auto_credit_on_stk !== false,
      minDepositCents: settings?.minDepositCents || 1000,
      currency: settings?.currency || "KES",
    },
    ledger,
    deposits,
    products,
  };
}

/**
 * Start a deposit. STK/prompt: money hits admin/platform first (status stk_sent / paid_platform).
 * destination: wallet | lock (+ productId / accountId for lock).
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
  const amount = Math.round(num(data.amountCents));
  if (amount < (settings.minDepositCents || 1000)) {
    throw new Error(`Minimum deposit is ${((settings.minDepositCents || 1000) / 100).toFixed(2)} ${settings.currency}.`);
  }
  const method = text(data.method).slice(0, 30) || "mpesa_stk";
  const destination = data.destination === "lock" ? "lock" : "wallet";
  if (destination === "lock" && !text(data.productId) && !text(data.accountId)) {
    throw new Error("Select a lock product or account for this deposit.");
  }

  await ensureWallet(userId, settings.currency);
  const depositId = crypto.randomUUID();
  const phone = text(data.phone).slice(0, 32);
  const paymentRef = text(data.paymentRef).slice(0, 80);

  await q(
    `insert into savings_wallet_deposits
     (id, user_id, amount_cents, currency, method, phone, payment_ref, destination, product_id, account_id, status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      depositId,
      userId,
      amount,
      settings.currency,
      method,
      phone,
      paymentRef,
      destination,
      text(data.productId),
      text(data.accountId),
      method.includes("stk") || method.includes("prompt") ? "stk_sent" : "pending",
    ],
  );

  // Attempt STK push when method is mpesa_stk and phone provided
  let stk: any = null;
  if ((method === "mpesa_stk" || method === "stk") && phone) {
    try {
      const mpesa = await import("@/lib/news/mpesa");
      if (typeof (mpesa as any).stkPush === "function") {
        stk = await (mpesa as any).stkPush({
          phone,
          amountCents: amount,
          accountReference: `SAVE-${depositId.slice(0, 8)}`,
          transactionDesc: "Money Lockers deposit",
          metadata: { savingsWalletDepositId: depositId, userId },
        });
      } else if (typeof (mpesa as any).initiateStkPush === "function") {
        stk = await (mpesa as any).initiateStkPush({
          phone,
          amount: Math.ceil(amount / 100),
          accountReference: `SAVE-${depositId.slice(0, 8)}`,
          transactionDesc: "Money Lockers deposit",
        });
      }
      if (stk?.CheckoutRequestID || stk?.checkoutRequestId) {
        await q(
          `update savings_wallet_deposits set
             checkout_request_id = $2,
             merchant_request_id = $3,
             status = 'stk_sent',
             updated_at = now()
           where id = $1`,
          [
            depositId,
            text(stk.CheckoutRequestID || stk.checkoutRequestId),
            text(stk.MerchantRequestID || stk.merchantRequestId),
          ],
        );
      }
    } catch (e: any) {
      // Keep deposit pending; user can complete via prompt / admin verify
      await q(
        `update savings_wallet_deposits set admin_note = $2, updated_at = now() where id = $1`,
        [depositId, text(e?.message || "STK init failed").slice(0, 300)],
      );
    }
  }

  // Manual/bank with payment ref: mark paid_platform awaiting admin verify
  if (paymentRef && !method.includes("stk")) {
    await q(
      `update savings_wallet_deposits set status = 'paid_platform', platform_received_at = now(), updated_at = now() where id = $1`,
      [depositId],
    );
  }

  return {
    depositId,
    status: method.includes("stk") ? "stk_sent" : paymentRef ? "paid_platform" : "pending",
    message: method.includes("stk")
      ? "STK Push sent. Complete the prompt on your phone. Funds go to LedgerlinePress first, then to your wallet or lock after verification."
      : "Deposit recorded. After LedgerlinePress verifies payment, money appears in your wallet or selected lock product.",
    stk,
  };
}

/** Mark platform received (e.g. STK callback) then optionally auto-credit */
export async function markSavingsWalletDepositPaidPlatform(input: {
  depositId?: string;
  checkoutRequestId?: string;
  paymentRef?: string;
  amountCents?: number;
}) {
  let rows: any[] = [];
  if (input.depositId) {
    rows = await q(`select * from savings_wallet_deposits where id = $1`, [input.depositId]);
  } else if (input.checkoutRequestId) {
    rows = await q(
      `select * from savings_wallet_deposits where checkout_request_id = $1 order by created_at desc limit 1`,
      [input.checkoutRequestId],
    );
  } else if (input.paymentRef) {
    rows = await q(
      `select * from savings_wallet_deposits where payment_ref = $1 order by created_at desc limit 1`,
      [input.paymentRef],
    );
  }
  const d = rows[0];
  if (!d) return { ok: false, reason: "deposit_not_found" };
  if (["credited", "cancelled"].includes(text(d.status))) return { ok: true, status: d.status };

  await q(
    `update savings_wallet_deposits set
       status = 'paid_platform',
       platform_received_at = coalesce(platform_received_at, now()),
       payment_ref = case when $2 <> '' then $2 else payment_ref end,
       updated_at = now()
     where id = $1`,
    [d.id, text(input.paymentRef)],
  );

  // Auto verify+credit when policy allows (STK success = verified payment)
  const settings = await getSavingsSettings().catch(() => null);
  const auto = (settings as any)?.auto_credit_on_stk !== false;
  if (auto) {
    return creditSavingsWalletDeposit({ depositId: text(d.id), adminNote: "Auto-credit after STK/platform receipt" });
  }
  return { ok: true, status: "paid_platform" };
}

/** Admin or auto: verify and credit wallet or lock product */
export async function creditSavingsWalletDeposit(input: {
  depositId: string;
  adminNote?: string;
}) {
  const rows = await q(`select * from savings_wallet_deposits where id = $1`, [input.depositId]);
  const d = rows[0];
  if (!d) throw new Error("Deposit not found.");
  if (text(d.status) === "credited") return { ok: true, status: "credited" };
  if (!["pending", "stk_sent", "paid_platform", "verified"].includes(text(d.status))) {
    throw new Error(`Cannot credit deposit in status ${d.status}.`);
  }

  const userId = text(d.user_id);
  const amount = num(d.amount_cents);
  const currency = text(d.currency) || "KES";
  const destination = text(d.destination) === "lock" ? "lock" : "wallet";

  await q(
    `update savings_wallet_deposits set
       status = 'verified',
       verified_at = now(),
       admin_note = case when $2 <> '' then $2 else admin_note end,
       updated_at = now()
     where id = $1`,
    [d.id, text(input.adminNote)],
  );

  if (destination === "wallet") {
    const wallet = await ensureWallet(userId, currency);
    const next = num(wallet.balance_cents) + amount;
    await q(
      `update savings_wallets set balance_cents = $2, updated_at = now() where user_id = $1`,
      [userId, next],
    );
    await postLedger({
      userId,
      kind: "deposit",
      amountCents: amount,
      balanceAfter: next,
      currency,
      refType: "wallet_deposit",
      refId: text(d.id),
      note: `Deposit via ${d.method}`,
    });
  } else {
    // Credit lock product: create savings_deposit on account (confirmed)
    let accountId = text(d.account_id);
    if (!accountId && text(d.product_id)) {
      // Open or reuse active account for product
      const existing = await q(
        `select id from savings_accounts where user_id = $1 and product_id = $2 and status = 'active' order by created_at desc limit 1`,
        [userId, text(d.product_id)],
      );
      accountId = text(existing[0]?.id);
      if (!accountId) {
        // open via savings helper if available
        try {
          const { openSavingsAccount } = await import("@/lib/news/savings");
          const acc = await openSavingsAccount({
            userId,
            productId: text(d.product_id),
            acceptedTerms: true,
          } as any);
          accountId = text((acc as any)?.id || (acc as any)?.accountId);
        } catch {
          /* fall through */
        }
      }
    }
    if (!accountId) throw new Error("No lock account for this deposit. Choose a product and try again.");

    const result = await createSavingsDeposit({
      userId,
      accountId,
      amountCents: amount,
      method: text(d.method) || "wallet",
      paymentRef: text(d.payment_ref) || `WALLET-${d.id}`,
      note: `From wallet deposit ${d.id}`,
    });
    // Mark linked
    await q(
      `update savings_deposits set wallet_deposit_id = $2, from_wallet = false where id = $1`,
      [result.depositId, text(d.id)],
    ).catch(() => null);

    const wallet = await ensureWallet(userId, currency);
    await q(
      `update savings_wallets set locked_cents = locked_cents + $2, updated_at = now() where user_id = $1`,
      [userId, amount],
    );
    await postLedger({
      userId,
      kind: "lock_credit",
      amountCents: amount,
      balanceAfter: num(wallet.balance_cents),
      currency,
      refType: "wallet_deposit",
      refId: text(d.id),
      productId: text(d.product_id),
      accountId,
      note: "Credited directly to lock product after verification",
    });
  }

  await q(
    `update savings_wallet_deposits set status = 'credited', credited_at = now(), updated_at = now() where id = $1`,
    [d.id],
  );
  return { ok: true, status: "credited", destination };
}

/** Transfer available wallet balance into a lock product account */
export async function transferWalletToLockFn({
  data,
  context,
}: {
  data: { amountCents: number; productId?: string; accountId?: string };
  context: unknown;
}) {
  const userId = requireUser(context);
  const amount = Math.round(num(data.amountCents));
  if (amount <= 0) throw new Error("Enter a positive amount.");
  const settings = await getSavingsSettings();
  if (!settings.enabled) throw new Error("Savings are not open.");

  const wallet = await ensureWallet(userId, settings.currency);
  if (num(wallet.balance_cents) < amount) throw new Error("Insufficient wallet balance.");

  let accountId = text(data.accountId);
  if (!accountId && text(data.productId)) {
    const existing = await q(
      `select id from savings_accounts where user_id = $1 and product_id = $2 and status = 'active' order by created_at desc limit 1`,
      [userId, text(data.productId)],
    );
    accountId = text(existing[0]?.id);
    if (!accountId) {
      const { openSavingsAccount } = await import("@/lib/news/savings");
      const acc = await openSavingsAccount({
        userId,
        productId: text(data.productId),
        acceptedTerms: true,
      } as any);
      accountId = text((acc as any)?.id || (acc as any)?.accountId);
    }
  }
  if (!accountId) throw new Error("Select a lock product.");

  const next = num(wallet.balance_cents) - amount;
  await q(
    `update savings_wallets set balance_cents = $2, locked_cents = locked_cents + $3, updated_at = now() where user_id = $1`,
    [userId, next, amount],
  );

  const dep = await createSavingsDeposit({
    userId,
    accountId,
    amountCents: amount,
    method: "wallet_transfer",
    paymentRef: `W2L-${id()}`,
    note: "Transfer from Money Lockers wallet",
  });
  await q(
    `update savings_deposits set from_wallet = true, wallet_deposit_id = $2 where id = $1`,
    [dep.depositId, ""],
  ).catch(() => null);

  await postLedger({
    userId,
    kind: "transfer_to_lock",
    amountCents: -amount,
    balanceAfter: next,
    currency: settings.currency,
    refType: "lock_account",
    refId: accountId,
    accountId,
    productId: text(data.productId),
    note: "Transferred to lock product",
  });

  return {
    ok: true,
    depositId: dep.depositId,
    balanceCents: next,
    message: "Funds moved to your lock product. They stay locked until maturity (or admin policy).",
  };
}

/** Wallet withdraw — only if admin enabled deposit withdrawable OR from matured unlock (future) */
export async function requestSavingsWalletWithdrawFn({
  data,
  context,
}: {
  data: { amountCents: number; destination?: string };
  context: unknown;
}) {
  const userId = requireUser(context);
  const settings = await getSavingsSettings();
  const withdrawEnabled = !!(settings as any).wallet_withdraw_enabled;
  const depositWithdrawable = !!(settings as any).wallet_deposit_withdrawable;
  if (!withdrawEnabled || !depositWithdrawable) {
    throw new Error(
      "Wallet deposits are not withdrawable until you lock a product and it matures, or LedgerlinePress enables wallet withdrawal.",
    );
  }
  const amount = Math.round(num(data.amountCents));
  if (amount <= 0) throw new Error("Enter a positive amount.");
  const wallet = await ensureWallet(userId, settings.currency);
  if (num(wallet.balance_cents) < amount) throw new Error("Insufficient wallet balance.");

  const next = num(wallet.balance_cents) - amount;
  await q(
    `update savings_wallets set balance_cents = $2, updated_at = now() where user_id = $1`,
    [userId, next],
  );
  await postLedger({
    userId,
    kind: "withdraw_hold",
    amountCents: -amount,
    balanceAfter: next,
    currency: settings.currency,
    status: "pending",
    note: text(data.destination).slice(0, 200) || "Withdrawal requested",
  });
  return {
    ok: true,
    message: "Withdrawal requested. LedgerlinePress will process payout to your saved method.",
    balanceCents: next,
  };
}

export async function adminListSavingsWalletDepositsFn({ context }: { context: unknown }) {
  const userId = requireUser(context);
  // lightweight admin check via savings requireAdmin pattern
  try {
    const { getSql: gs } = await import("@/lib/db");
    const sql = await gs();
    const roles = await (sql as any)`select role from profiles where user_id = ${userId} limit 1`;
    const role = text(roles?.[0]?.role || roles?.[0]?.[0]?.role);
    if (!["admin", "superadmin", "editor", "staff"].includes(role)) {
      // also check better-auth style
      const r2 = await q(`select role from user_roles where user_id = $1 limit 1`, [userId]).catch(() => []);
      const role2 = text((r2[0] as any)?.role);
      if (!["admin", "superadmin", "editor", "staff"].includes(role2) && role !== "admin") {
        throw new Error("Admin only");
      }
    }
  } catch (e: any) {
    if (String(e?.message).includes("Admin")) throw e;
  }
  const pending = await q(
    `select * from savings_wallet_deposits
     where status in ('pending','stk_sent','paid_platform','verified')
     order by created_at desc limit 100`,
  );
  return { deposits: pending };
}

export async function adminCreditSavingsWalletDepositFn({
  data,
  context,
}: {
  data: { depositId: string; adminNote?: string };
  context: unknown;
}) {
  requireUser(context);
  return creditSavingsWalletDeposit({ depositId: data.depositId, adminNote: data.adminNote });
}
