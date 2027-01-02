/**
 * Platform-first payments for LedgerlinePress.
 * - All customer/user payments collect to platform receive accounts by default.
 * - Users do NOT publish personal payment details for others to pay them, unless allow_direct_receive.
 * - Earnings credit internal wallet; users withdraw to M-Pesa / Airtel / bank (fee optional).
 * - Withdraw amounts can be as low as 1 cent when policy allows.
 */
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";
import { brandEmailFrom, brandSubject, brandBody } from "./ledgerlinepress-branding";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.userId || ctx?.user?.id || ctx?.session?.userId || null;
}
/** The sign-in check only passes the user id, so the role is read from the database. */
async function isAdmin(ctx: any) {
  const userId = uid(ctx);
  if (!userId) return false;
  const row = await q1<{ role: string }>(`select role from profiles where user_id = $1`, [userId]);
  return ["admin", "super_admin"].includes(String(row?.role || ""));
}

export async function getPaymentPolicy() {
  return (
    (await q1(`select * from platform_payment_policy where id = 1`).catch(() => null)) || {
      force_platform_collect: true,
      allow_direct_receive_global: false,
      require_agreed_terms_for_direct: true,
      withdraw_enabled: true,
      withdraw_min_cents: 1,
      withdraw_max_cents: 50_000_000,
      withdraw_fee_bps: 0,
      withdraw_fee_flat_cents: 0,
      withdraw_auto_disburse: false,
      deposit_enabled: true,
    }
  );
}

/** Whether this profile may show direct payment details to other users */
export async function canShowDirectReceive(userId: string): Promise<boolean> {
  const policy = await getPaymentPolicy();
  // Partner paid path: active partner_direct_until / subscription (even if global flag was false, paid partner may show)
  try {
    const { hasActivePartnerDirect } = await import("./partner-direct.server");
    if (await hasActivePartnerDirect(userId)) {
      return true;
    }
  } catch { /* */ }
  if (!(policy as any).allow_direct_receive_global) return false;
  const p = await q1(
    `select allow_direct_receive, direct_receive_terms_accepted_at, partner_direct_until from profiles where user_id = $1 or id = $1`,
    [userId],
  );
  if (!(p as any)?.allow_direct_receive) return false;
  if ((p as any)?.partner_direct_until && new Date((p as any).partner_direct_until).getTime() < Date.now()) {
    return false;
  }
  if ((policy as any).require_agreed_terms_for_direct && !(p as any)?.direct_receive_terms_accepted_at) {
    return false;
  }
  return true;
}

/** Public checkout always returns platform accounts — never user personal tills — unless direct allowed */
export async function getCollectAccountsForCheckout(payeeUserId?: string) {
  const policy = await getPaymentPolicy();
  if (payeeUserId && (await canShowDirectReceive(payeeUserId))) {
    const p = await q1(
      `select payment_phone, payment_method, market_pay_phone, market_pay_till, market_pay_method, display_name
       from profiles where user_id = $1 or id = $1`,
      [payeeUserId],
    );
    const pp = await q1(
      `select public_pay_method, public_pay_phone, public_pay_till, public_pay_paybill, public_pay_account, public_pay_note,
              market_pay_method, market_pay_phone, market_pay_till, payment_phone, payment_method, display_name
       from profiles where user_id = $1 or id = $1`,
      [payeeUserId],
    );
    const ident =
      (pp as any)?.public_pay_till ||
      (pp as any)?.public_pay_phone ||
      (pp as any)?.public_pay_paybill ||
      (pp as any)?.market_pay_till ||
      (pp as any)?.market_pay_phone ||
      (pp as any)?.payment_phone ||
      "";
    return {
      mode: "direct_allowed" as const,
      message:
        "LedgerlinePress partner. Read buyer caution terms. You are paying the partner, not LedgerlinePress staff.",
      accounts: [
        {
          kind: (pp as any)?.public_pay_method || (pp as any)?.market_pay_method || (pp as any)?.payment_method || "mpesa_phone",
          label: `${(pp as any)?.display_name || "Partner"} (LedgerlinePress partner)`,
          identifier: ident,
          note: (pp as any)?.public_pay_note || "",
        },
      ],
    };
  }
  const accounts = await q(
    `select id, kind, label, identifier, account_name, bank_name, instructions
     from platform_receive_accounts where active = true order by is_default desc, sort_order`,
  ).catch(() => []);
  return {
    mode: "platform" as const,
    message:
      "All payments go through LedgerlinePress accounts. Your balance is credited after confirmation; withdraw to your preferred method anytime.",
    forcePlatform: !!(policy as any).force_platform_collect,
    accounts,
  };
}

export async function ensureWallet(userId: string) {
  await q(
    `insert into user_wallets (user_id, available_cents, pending_cents, currency)
     values ($1, 0, 0, 'KES') on conflict (user_id) do nothing`,
    [userId],
  ).catch(() => null);
}

export async function creditWallet(input: {
  userId: string;
  amountCents: number;
  refType?: string;
  refId?: string;
  note?: string;
}) {
  if (input.amountCents <= 0) return { ok: false };
  await ensureWallet(input.userId);
  await q(
    `update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
    [input.userId, input.amountCents],
  );
  const w = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
  await q(
    `insert into wallet_ledger (user_id, kind, amount_cents, reason, source_type, source_id, idempotency_key)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [input.userId, "credit", input.amountCents, input.note || "Credit via LedgerlinePress", input.refType || "", input.refId || "", crypto.randomUUID()],
  ).catch((e) => console.error("[wallet-ledger]", e));
  return { ok: true };
}

export async function debitWallet(input: {
  userId: string;
  amountCents: number;
  refType?: string;
  refId?: string;
  note?: string;
  kind?: string;
}) {
  if (input.amountCents <= 0) return { ok: false };
  await ensureWallet(input.userId);
  const w = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
  if (Number((w as any)?.available_cents || 0) < input.amountCents) {
    throw new Error("Insufficient wallet balance.");
  }
  await q(
    `update user_wallets set available_cents = available_cents - $2, updated_at = now() where user_id = $1`,
    [input.userId, input.amountCents],
  );
  const after = await q1(`select available_cents from user_wallets where user_id = $1`, [input.userId]);
  await q(
    `insert into wallet_ledger (user_id, kind, amount_cents, reason, source_type, source_id, idempotency_key)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [input.userId, input.kind || "debit", input.amountCents, input.note || "", input.refType || "", input.refId || "", crypto.randomUUID()],
  ).catch((e) => console.error("[wallet-ledger]", e));
  return { ok: true };
}

function calcWithdrawFee(amount: number, policy: any) {
  const bps = Number(policy.withdraw_fee_bps) || 0;
  const flat = Number(policy.withdraw_fee_flat_cents) || 0;
  return Math.floor((amount * bps) / 10000) + flat;
}

/** Attempt M-Pesa B2C if configured; otherwise leave pending for staff */
async function tryAutoDisburse(phone: string, amountCents: number, ref: string) {
  const shortcode = process.env.MPESA_B2C_SHORTCODE || process.env.MPESA_SHORTCODE;
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;
  if (!shortcode || !key || !secret || !phone) {
    return { sent: false, reason: "b2c_not_configured" };
  }
  // Placeholder: real B2C needs OAuth + security credential; log intent for ops
  console.info("[B2C intent]", { phone, amountCents, ref, shortcode });
  return { sent: false, reason: "b2c_queued_for_gateway", note: "Configure M-Pesa B2C credentials for automatic send." };
}

// ─── Server functions ────────────────────────────────────────────────────────

export async function getPaymentPolicyFn(opts?: { context?: any }) {
  if (!(await isAdmin(opts?.context))) throw new Error("LedgerlinePress staff only");
  const p = await getPaymentPolicy();
  const accounts = await q(
    `select id, kind, label, identifier, account_name, is_default, active from platform_receive_accounts order by sort_order`,
  ).catch(() => []);
  return { policy: p, receiveAccounts: accounts };

}


export async function adminSavePaymentPolicyFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    if (!(await isAdmin(context))) throw new Error("LedgerlinePress staff only");
    await q(
      `insert into platform_payment_policy
       (id, force_platform_collect, allow_direct_receive_global, require_agreed_terms_for_direct,
        withdraw_enabled, withdraw_min_cents, withdraw_max_cents, withdraw_fee_bps, withdraw_fee_flat_cents,
        withdraw_auto_disburse, deposit_enabled, updated_at)
       values (1, coalesce($1,true), coalesce($2,false), coalesce($3,true),
         coalesce($4,true), coalesce($5,1), coalesce($6,50000000), coalesce($7,0), coalesce($8,0),
         coalesce($9,false), coalesce($10,true), now())
       on conflict (id) do update set
         force_platform_collect = coalesce($1, platform_payment_policy.force_platform_collect),
         allow_direct_receive_global = coalesce($2, platform_payment_policy.allow_direct_receive_global),
         require_agreed_terms_for_direct = coalesce($3, platform_payment_policy.require_agreed_terms_for_direct),
         withdraw_enabled = coalesce($4, platform_payment_policy.withdraw_enabled),
         withdraw_min_cents = coalesce($5, platform_payment_policy.withdraw_min_cents),
         withdraw_max_cents = coalesce($6, platform_payment_policy.withdraw_max_cents),
         withdraw_fee_bps = coalesce($7, platform_payment_policy.withdraw_fee_bps),
         withdraw_fee_flat_cents = coalesce($8, platform_payment_policy.withdraw_fee_flat_cents),
         withdraw_auto_disburse = coalesce($9, platform_payment_policy.withdraw_auto_disburse),
         deposit_enabled = coalesce($10, platform_payment_policy.deposit_enabled),
         updated_at = now()`,
      [
        data.forcePlatformCollect ?? null,
        data.allowDirectReceiveGlobal ?? null,
        data.requireAgreedTermsForDirect ?? null,
        data.withdrawEnabled ?? null,
        data.withdrawMinCents ?? null,
        data.withdrawMaxCents ?? null,
        data.withdrawFeeBps ?? null,
        data.withdrawFeeFlatCents ?? null,
        data.withdrawAutoDisburse ?? null,
        data.depositEnabled ?? null,
      ],
    );
    return { ok: true };
  
}


export async function adminSaveReceiveAccountFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    if (!(await isAdmin(context))) throw new Error("LedgerlinePress staff only");
    const id = data.id || crypto.randomUUID();
    if (data.isDefault) {
      await q(`update platform_receive_accounts set is_default = false`).catch(() => null);
    }
    await q(
      `insert into platform_receive_accounts
       (id, kind, label, identifier, account_name, bank_name, instructions, is_default, active)
       values ($1,$2,$3,$4,$5,$6,$7,coalesce($8,false),coalesce($9,true))
       on conflict (id) do update set
         kind=excluded.kind, label=excluded.label, identifier=excluded.identifier,
         account_name=excluded.account_name, bank_name=excluded.bank_name,
         instructions=excluded.instructions, is_default=excluded.is_default, active=excluded.active`,
      [
        id,
        data.kind,
        data.label,
        data.identifier,
        data.accountName || "",
        data.bankName || "",
        data.instructions || "",
        data.isDefault ?? false,
        data.active ?? true,
      ],
    );
    return { ok: true, id };
  
}


export async function adminSetUserDirectReceiveFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    if (!(await isAdmin(context))) throw new Error("LedgerlinePress staff only");
    await q(
      `update profiles set allow_direct_receive = $2,
         direct_receive_terms_accepted_at = case when $2 then coalesce(direct_receive_terms_accepted_at, now()) else null end
       where user_id = $1 or id = $1`,
      [data.userId, data.allow],
    );
    return { ok: true };
  
}


export async function getCheckoutPayInstructionsFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;
  return getCollectAccountsForCheckout(data.payeeUserId);
}


export async function getMyWalletFn(opts?: { data?: any; context?: any }) {
  const context = opts?.context as any;

    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await ensureWallet(userId);
    const w = await q1(`select * from user_wallets where user_id = $1`, [userId]);
    const ledger = await q(
      `select * from wallet_ledger where user_id = $1 order by created_at desc limit 30`,
      [userId],
    ).catch(() => []);
    const policy = await getPaymentPolicy();
    const profile = await q1(
      `select withdraw_method, withdraw_phone, withdraw_till, withdraw_paybill, withdraw_account,
              withdraw_airtel_phone, withdraw_bank_name, withdraw_bank_account, allow_direct_receive
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    const e = await q1<{ earned: number; open: number }>(
      `select ll_earned_balance($1) as earned, ll_withdrawable_earnings($1) as open`,
      [userId],
    );
    const creditCents = Number((w as any)?.available_cents || 0);
    const earnedCents = Number(e?.earned || 0);
    return {
      wallet: w,
      ledger,
      policy,
      withdrawProfile: profile,
      earnedCents,
      creditCents,
      totalCents: earnedCents + creditCents,
      withdrawableCents: Number(e?.open || 0) + creditCents,
    };
  
}


/** Withdraw destination — for receiving FROM LedgerlinePress only, not public pay-me details */
export async function saveMyWithdrawDestinationFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    await q(
      `update profiles set
         withdraw_method = $2,
         withdraw_phone = coalesce($3, withdraw_phone),
         withdraw_till = coalesce($4, withdraw_till),
         withdraw_paybill = coalesce($5, withdraw_paybill),
         withdraw_account = coalesce($6, withdraw_account),
         withdraw_airtel_phone = coalesce($7, withdraw_airtel_phone),
         withdraw_bank_name = coalesce($8, withdraw_bank_name),
         withdraw_bank_account = coalesce($9, withdraw_bank_account)
       where user_id = $1 or id = $1`,
      [
        userId,
        data.method,
        data.phone ?? null,
        data.till ?? null,
        data.paybill ?? null,
        data.account ?? null,
        data.airtelPhone ?? null,
        data.bankName ?? null,
        data.bankAccount ?? null,
      ],
    );
    return {
      ok: true,
      message:
        "Withdraw destination saved. This is only used when LedgerlinePress pays you — not shown to buyers unless the account is a LedgerlinePress partner.",
    };
  
}


export async function requestWalletWithdrawFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const policy = await getPaymentPolicy();
    if (!(policy as any).withdraw_enabled) {
      throw new Error("Withdrawals are temporarily disabled by LedgerlinePress.");
    }
    const amount = Math.floor(Number(data.amountCents) || 0);
    // Sitewide LedgerlinePress minimum (pageKey "wallet" is not exempt by default)
    try {
      const { assertMinWithdrawal } = await import("./manual-payments.server");
      await assertMinWithdrawal(amount, "wallet");
    } catch (e) {
      if (e instanceof Error && e.message.includes("Minimum withdrawal")) throw e;
    }
    const minC = Number((policy as any).withdraw_min_cents) || 1;
    const maxC = Number((policy as any).withdraw_max_cents) || 50_000_000;
    if (amount < minC) throw new Error(`Minimum withdrawal is ${(minC / 100).toFixed(0)} KES.`);
    if (amount > maxC) throw new Error(`Maximum withdrawal is ${(maxC / 100).toFixed(0)} KES.`);

    const prof = await q1(
      `select withdraw_method, withdraw_phone, withdraw_till, withdraw_paybill, withdraw_account,
              withdraw_airtel_phone, withdraw_bank_name, withdraw_bank_account
       from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    const method = String((prof as any)?.withdraw_method || "mpesa_phone");
    const dest = {
      method,
      phone: (prof as any)?.withdraw_phone,
      till: (prof as any)?.withdraw_till,
      paybill: (prof as any)?.withdraw_paybill,
      account: (prof as any)?.withdraw_account,
      airtel: (prof as any)?.withdraw_airtel_phone,
      bankName: (prof as any)?.withdraw_bank_name,
      bankAccount: (prof as any)?.withdraw_bank_account,
    };
    if (method === "mpesa_phone" && !dest.phone) {
      throw new Error("Set your M-Pesa phone under withdraw destination first.");
    }
    if (method === "airtel" && !dest.airtel) {
      throw new Error("Set your Airtel Money number first.");
    }

    const fee = calcWithdrawFee(amount, policy);
    const totalDebit = amount; // user requests amount to leave wallet; fee taken from amount or extra?
    // Fee taken from withdrawal amount so net sent = amount - fee
    if (amount <= fee) throw new Error("Amount too small after transaction fee.");
    const net = amount - fee;

    // Reserve the money first (atomic), then try to send it.
    const id = crypto.randomUUID();
    await q(`select ll_wallet_withdraw($1,$2,$3,$4,$5,$6)`, [id, userId, amount, fee, method, JSON.stringify(dest)]);
    if (fee > 0) {
      await q(
        `insert into platform_revenue_ledger (id, source, ref_id, amount_cents, note)
         values ($1,'withdraw_fee',$2,$3,'User withdrawal fee') on conflict do nothing`,
        [crypto.randomUUID(), userId, fee],
      ).catch(() => null);
    }

    let status = "pending";
    if ((policy as any).withdraw_auto_disburse && (method === "mpesa_phone" || method === "airtel")) {
      const phone = method === "airtel" ? dest.airtel : dest.phone;
      const result = await tryAutoDisburse(String(phone), net, id);
      status = result.sent ? "paid" : "approved"; // approved = queued for the gateway
      await q(`update user_withdraw_requests set status = $2, disbursement_ref = $3 where id = $1`, [
        id,
        status,
        result.sent ? "auto" : result.reason || "",
      ]);
    }

    return {
      ok: true,
      requestId: id,
      amountCents: amount,
      feeCents: fee,
      netCents: net,
      status,
      message:
        status === "paid"
          ? "Withdrawal sent to your preferred method."
          : "Withdrawal submitted. LedgerlinePress will send net amount to your preferred method.",
    };
  
}


export async function startWalletDepositFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const policy = await getPaymentPolicy();
    if (!(policy as any).deposit_enabled) throw new Error("Deposits disabled.");
    const amount = Math.floor(Number(data.amountCents) || 0);
    if (amount < 1) throw new Error("Minimum deposit is 1 cent.");
    const id = crypto.randomUUID();
    await q(
      `insert into user_deposit_intents (id, user_id, amount_cents, status, method)
       values ($1,$2,$3,'pending','mpesa_stk')`,
      [id, userId, amount],
    );
    const collect = await getCollectAccountsForCheckout();
    return {
      ok: true,
      depositId: id,
      amountCents: amount,
      featureKey: "wallet_deposit",
      collect,
      message: "Pay LedgerlinePress to fund your wallet.",
    };
  
}


export async function fulfillWalletDepositFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    const dep = await q1(`select * from user_deposit_intents where id = $1`, [data.depositId]);
    if (!dep) throw new Error("Not found");
    // No context means the server's own verified-payment handler (there is no browser endpoint for this).
    if (context && String((dep as any).user_id) !== uid(context) && !(await isAdmin(context))) {
      throw new Error("Not allowed");
    }
    if ((dep as any).status === "confirmed") return { ok: true, already: true };
    // Claim the deposit first, so a repeated callback cannot credit it twice.
    const claimed = await q(
      `update user_deposit_intents set status = 'confirmed', payment_ref = $2, confirmed_at = now()
       where id = $1 and status <> 'confirmed' returning id`,
      [data.depositId, data.paymentRef || ""],
    );
    if (!claimed.length) return { ok: true, already: true };
    await creditWallet({
      userId: String((dep as any).user_id),
      amountCents: Number((dep as any).amount_cents),
      refType: "deposit",
      refId: data.depositId,
      note: "Wallet deposit via LedgerlinePress",
    });
    return { ok: true };
  
}


export async function adminProcessWithdrawFn(opts?: { data?: any; context?: any }) {
  const data = opts?.data as any;
  const context = opts?.context as any;

    if (!(await isAdmin(context))) throw new Error("LedgerlinePress staff only");
    const row = await q1(`select * from user_withdraw_requests where id = $1`, [data.requestId]);
    if (!row) throw new Error("Not found");
    if (String((row as any).status) === "rejected") throw new Error("A rejected request cannot be changed.");
    if (data.status === "rejected") {
      if (String((row as any).status) === "paid") throw new Error("A paid request cannot be rejected.");
      if (Number((row as any).credit_cents) > 0) {
        await creditWallet({
          userId: String((row as any).user_id),
          amountCents: Number((row as any).credit_cents),
          refType: "withdraw_refund",
          refId: data.requestId,
          note: "Withdraw rejected — refunded to wallet",
        });
      }
    }
    await q(
      `update user_withdraw_requests set status = $2, admin_note = coalesce($3,''), disbursement_ref = coalesce($4, disbursement_ref),
         processed_at = now(), processed_by = $5 where id = $1`,
      [data.requestId, data.status, data.note ?? null, data.disbursementRef ?? null, uid(context)],
    );
    return { ok: true };
  
}
