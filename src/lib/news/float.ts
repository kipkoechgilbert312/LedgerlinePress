/**
 * Newsroom float / receiving-account balances.
 * Admin tops up any account; dashboard shows all balances and low-float alerts.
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

export type FloatAccount = {
  id: string;
  kind: string;
  label: string;
  identifier: string;
  currency: string;
  balanceCents: number;
  lowThresholdCents: number;
  notes: string;
  sortOrder: number;
  active: boolean;
  updatedAt: string;
  isLow: boolean;
};

export type FloatLedgerRow = {
  id: string;
  accountId: string;
  kind: string;
  amountCents: number;
  balanceAfterCents: number;
  note: string;
  ref: string;
  actorId: string;
  createdAt: string;
};

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  if (String(rows[0]?.role) !== "admin") {
    throw new Error("Admins only.");
  }
}

/** Sync identifiers from site_settings into float_accounts labels (best-effort). */
export async function syncFloatIdentifiersFromSettings(): Promise<void> {
  const sql = await getSql();
  const rows = await sql`
    select receiving_mpesa_till, receiving_mpesa_paybill, receiving_mpesa_paybill_account,
           receiving_mpesa_phone, receiving_bank_name, receiving_bank_account_number,
           receiving_paypal_email
    from site_settings where id = 1
  `;
  const s = rows[0] || {};
  const updates: [string, string, string][] = [
    ["float-mpesa-till", text(s.receiving_mpesa_till), "M-Pesa Till"],
    ["float-mpesa-paybill", [text(s.receiving_mpesa_paybill), text(s.receiving_mpesa_paybill_account)].filter(Boolean).join(" / "), "M-Pesa Paybill"],
    ["float-mpesa-phone", text(s.receiving_mpesa_phone), "M-Pesa Phone"],
    ["float-bank", [text(s.receiving_bank_name), text(s.receiving_bank_account_number)].filter(Boolean).join(" · "), "Bank account"],
    ["float-paypal", text(s.receiving_paypal_email), "PayPal"],
  ];
  for (const [id, identifier, label] of updates) {
    if (!identifier) continue;
    await sql`
      update float_accounts
      set identifier = ${identifier.slice(0, 120)},
          label = case when label = '' then ${label} else label end,
          updated_at = now()
      where id = ${id}
    `;
  }
}

export async function listFloatAccounts(): Promise<FloatAccount[]> {
  const sql = await getSql();
  try {
    await syncFloatIdentifiersFromSettings();
  } catch {
    /* settings may not have columns yet */
  }
  const rows = await sql`
    select * from float_accounts
    where active = true
    order by sort_order, label
  `;
  return rows.map((r: Record<string, any>) => {
    const balance = num(r.balance_cents);
    const low = num(r.low_threshold_cents);
    return {
      id: text(r.id),
      kind: text(r.kind),
      label: text(r.label),
      identifier: text(r.identifier),
      currency: text(r.currency) || "KES",
      balanceCents: balance,
      lowThresholdCents: low,
      notes: text(r.notes),
      sortOrder: num(r.sort_order),
      active: flag(r.active),
      updatedAt: text(r.updated_at),
      isLow: low > 0 && balance < low,
    };
  });
}

export async function listFloatLedger(accountId?: string, limit = 50): Promise<FloatLedgerRow[]> {
  const sql = await getSql();
  const lim = Math.min(200, Math.max(1, limit));
  const rows = accountId
    ? await sql`
        select * from float_ledger
        where account_id = ${accountId}
        order by created_at desc
        limit ${lim}
      `
    : await sql`
        select * from float_ledger
        order by created_at desc
        limit ${lim}
      `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    accountId: text(r.account_id),
    kind: text(r.kind),
    amountCents: num(r.amount_cents),
    balanceAfterCents: num(r.balance_after_cents),
    note: text(r.note),
    ref: text(r.ref),
    actorId: text(r.actor_id),
    createdAt: text(r.created_at),
  }));
}

/**
 * Top up or adjust a float account.
 * amountCents > 0 = money in (topup / sponsorship / claim)
 * amountCents < 0 = money out (payout / fee / transfer)
 */
export async function recordFloatMovement(input: {
  accountId: string;
  kind: string;
  amountCents: number;
  note?: string;
  ref?: string;
  actorId: string;
}): Promise<{ balanceCents: number }> {
  const sql = await getSql();
  const kind = text(input.kind) || "other";
  const allowed = ["topup", "adjustment", "payout_out", "sponsorship_in", "claim_in", "transfer", "fee", "other", "deposit_in", "mpesa_c2b", "mpesa_stk", "paypal_in", "bank_in"];
  if (!allowed.includes(kind)) throw new Error("Invalid movement kind.");
  const amount = Math.round(input.amountCents);
  if (amount === 0) throw new Error("Amount cannot be zero.");

  const acc = await sql`select id, balance_cents from float_accounts where id = ${input.accountId} and active = true`;
  if (!acc[0]) throw new Error("Float account not found.");
  const current = num(acc[0].balance_cents);
  const next = current + amount;
  if (next < 0) throw new Error("Insufficient float balance for this operation.");

  const id = crypto.randomUUID();
  await sql`
    update float_accounts
    set balance_cents = ${next}, updated_at = now()
    where id = ${input.accountId}
  `;
  await sql`
    insert into float_ledger (id, account_id, kind, amount_cents, balance_after_cents, note, ref, actor_id)
    values (
      ${id}, ${input.accountId}, ${kind}, ${amount}, ${next},
      ${text(input.note).slice(0, 500)}, ${text(input.ref).slice(0, 120)}, ${text(input.actorId)}
    )
  `;
  return { balanceCents: next };
}

export async function updateFloatAccountMeta(input: {
  id: string;
  label?: string;
  identifier?: string;
  currency?: string;
  lowThresholdCents?: number;
  notes?: string;
  active?: boolean;
}): Promise<void> {
  const sql = await getSql();
  const rows = await sql`select id from float_accounts where id = ${input.id}`;
  if (!rows[0]) throw new Error("Account not found.");
  if (input.label != null) {
    await sql`update float_accounts set label = ${text(input.label).slice(0, 80)}, updated_at = now() where id = ${input.id}`;
  }
  if (input.identifier != null) {
    await sql`update float_accounts set identifier = ${text(input.identifier).slice(0, 120)}, updated_at = now() where id = ${input.id}`;
  }
  if (input.currency != null) {
    await sql`update float_accounts set currency = ${text(input.currency).slice(0, 8)}, updated_at = now() where id = ${input.id}`;
  }
  if (input.lowThresholdCents != null) {
    await sql`update float_accounts set low_threshold_cents = ${Math.max(0, Math.round(input.lowThresholdCents))}, updated_at = now() where id = ${input.id}`;
  }
  if (input.notes != null) {
    await sql`update float_accounts set notes = ${text(input.notes).slice(0, 500)}, updated_at = now() where id = ${input.id}`;
  }
  if (input.active != null) {
    await sql`update float_accounts set active = ${Boolean(input.active)}, updated_at = now() where id = ${input.id}`;
  }
}

export async function createFloatAccount(input: {
  kind: string;
  label: string;
  identifier?: string;
  currency?: string;
  lowThresholdCents?: number;
}): Promise<string> {
  const sql = await getSql();
  const kind = text(input.kind);
  const allowed = ["mpesa_till", "mpesa_paybill", "mpesa_phone", "bank", "paypal", "usdt", "other"];
  if (!allowed.includes(kind)) throw new Error("Invalid account kind.");
  const id = `float-${crypto.randomUUID().slice(0, 12)}`;
  await sql`
    insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order)
    values (
      ${id}, ${kind}, ${text(input.label).slice(0, 80) || kind},
      ${text(input.identifier).slice(0, 120)},
      ${text(input.currency).slice(0, 8) || "KES"},
      0,
      ${Math.max(0, Math.round(input.lowThresholdCents || 0))},
      100
    )
  `;
  return id;
}


/**
 * Credit a receiving account from an external payment (idempotent on source+ref).
 * Returns null if this deposit was already recorded.
 */
export async function creditInboundDeposit(input: {
  source: "mpesa_c2b" | "mpesa_stk" | "paypal" | "bank_claim" | "manual";
  externalRef: string;
  accountId: string;
  amountCents: number;
  currency?: string;
  payer?: string;
  detail?: string;
  actorId?: string;
}): Promise<{ balanceCents: number; duplicate: boolean } | null> {
  const sql = await getSql();
  const ref = text(input.externalRef).slice(0, 120);
  const source = text(input.source).slice(0, 40);
  const amount = Math.round(input.amountCents);
  if (!ref || amount <= 0) return null;

  try {
    const existing = await sql`select id from inbound_deposits where source = ${source} and external_ref = ${ref} limit 1`;
    if (existing[0]) return { balanceCents: 0, duplicate: true };
  } catch {
    /* table may not exist yet — fall through and still credit ledger */
  }

  const kindMap: Record<string, string> = {
    mpesa_c2b: "mpesa_c2b",
    mpesa_stk: "mpesa_stk",
    paypal: "paypal_in",
    bank_claim: "bank_in",
    manual: "deposit_in",
  };
  const movementKind = kindMap[source] || "deposit_in";

  try {
    await sql`
      insert into inbound_deposits (id, source, external_ref, account_id, amount_cents, currency, payer, detail)
      values (
        ${crypto.randomUUID()}, ${source}, ${ref}, ${input.accountId},
        ${amount}, ${text(input.currency || "KES").slice(0, 8)},
        ${text(input.payer).slice(0, 120)}, ${text(input.detail).slice(0, 500)}
      )
    `;
  } catch (e: any) {
    // unique violation = already credited
    if (String(e?.message || e).toLowerCase().includes("unique") || String(e?.code) === "23505") {
      return { balanceCents: 0, duplicate: true };
    }
    /* if table missing, still try ledger */
  }

  const result = await recordFloatMovement({
    accountId: input.accountId,
    kind: movementKind,
    amountCents: amount,
    note: text(input.detail).slice(0, 500) || `${source} deposit`,
    ref,
    actorId: text(input.actorId) || "system",
  });
  return { balanceCents: result.balanceCents, duplicate: false };
}

/** Pick float account for M-Pesa shortcode / till / paybill from settings + float rows. */
export async function resolveMpesaFloatAccount(shortcode: string): Promise<string> {
  const sql = await getSql();
  const code = text(shortcode).trim();
  if (code) {
    const byId = await sql`
      select id from float_accounts
      where active = true and identifier ilike ${"%" + code + "%"}
        and kind in ('mpesa_till', 'mpesa_paybill', 'mpesa_phone')
      order by sort_order limit 1
    `;
    if (byId[0]) return text(byId[0].id);
  }
  try {
    const s = await sql`select receiving_mpesa_till, receiving_mpesa_paybill from site_settings where id = 1`;
    const till = text(s[0]?.receiving_mpesa_till);
    const paybill = text(s[0]?.receiving_mpesa_paybill);
    if (code && till && code === till) return "float-mpesa-till";
    if (code && paybill && code === paybill) return "float-mpesa-paybill";
  } catch { /* */ }
  // Prefer paybill, then till, then phone
  for (const id of ["float-mpesa-paybill", "float-mpesa-till", "float-mpesa-phone"]) {
    const r = await sql`select id from float_accounts where id = ${id} and active = true`;
    if (r[0]) return id;
  }
  const any = await sql`select id from float_accounts where active = true and kind like 'mpesa%' order by sort_order limit 1`;
  return text(any[0]?.id) || "float-mpesa-paybill";
}


/** A float top-up paid by M-Pesa STK push. */
export type FloatTopupRow = {
  id: string;
  accountId: string;
  accountLabel: string;
  phone: string;
  amountCents: number;
  status: string;
  mpesaReceipt: string;
  resultDesc: string;
  createdAt: string;
  completedAt: string;
};

export async function listFloatTopups(accountId?: string, limit = 20): Promise<FloatTopupRow[]> {
  const sql = await getSql();
  const lim = Math.min(100, Math.max(1, limit));
  const rows = accountId
    ? await sql`
        select t.*, a.label as account_label
        from float_topups t join float_accounts a on a.id = t.account_id
        where t.account_id = ${accountId}
        order by t.created_at desc
        limit ${lim}
      `
    : await sql`
        select t.*, a.label as account_label
        from float_topups t join float_accounts a on a.id = t.account_id
        order by t.created_at desc
        limit ${lim}
      `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    accountId: text(r.account_id),
    accountLabel: text(r.account_label),
    phone: text(r.phone),
    amountCents: num(r.amount_cents),
    status: text(r.status),
    mpesaReceipt: text(r.mpesa_receipt),
    resultDesc: text(r.result_desc),
    createdAt: text(r.created_at),
    completedAt: text(r.completed_at),
  }));
}

/**
 * Called by the M-Pesa STK callback. Only a pending top-up that matches the
 * CheckoutRequestID is settled, and it is credited once. The amount must match
 * what was requested; a mismatch is recorded as failed and credits nothing.
 */
export async function settleFloatTopup(input: {
  checkoutRequestId: string;
  succeeded: boolean;
  receipt: string;
  amountKes: number;
  resultDesc: string;
}): Promise<"credited" | "failed" | "ignored"> {
  const sql = await getSql();
  const checkout = text(input.checkoutRequestId).slice(0, 120);
  if (!checkout) return "ignored";
  const found = await sql`
    select id, account_id, phone, amount_cents, created_by
    from float_topups
    where checkout_request_id = ${checkout} and status = 'pending'
    limit 1
  `;
  const row = found[0];
  if (!row) return "ignored";

  const receipt = text(input.receipt).slice(0, 60);
  let status: "completed" | "failed" = input.succeeded ? "completed" : "failed";
  let detail = text(input.resultDesc).slice(0, 300);
  const expectedCents = num(row.amount_cents);
  const paidCents = Math.round(num(input.amountKes) * 100);
  if (input.succeeded && Math.abs(expectedCents - paidCents) > 100) {
    status = "failed";
    detail = `Amount mismatch: requested KES ${expectedCents / 100}, M-Pesa reported KES ${input.amountKes}.`;
  }

  const claimed = await sql`
    update float_topups
    set status = ${status}, mpesa_receipt = ${receipt}, result_desc = ${detail}, completed_at = now()
    where id = ${row.id} and status = 'pending'
    returning id
  `;
  if (!claimed[0]) return "ignored";
  if (status !== "completed") return "failed";

  await creditInboundDeposit({
    source: "mpesa_stk",
    externalRef: receipt || checkout,
    accountId: text(row.account_id),
    amountCents: expectedCents,
    payer: text(row.phone),
    detail: "Float top-up via M-Pesa",
    actorId: text(row.created_by) || "system",
  });
  return "credited";
}

// ---------- Server functions ----------

export const floatAccountsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return listFloatAccounts();
  });

export const floatLedgerFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { accountId?: string; limit?: number }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    return listFloatLedger(data?.accountId, data?.limit);
  });

export const floatTopupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    accountId: string;
    amountCents: number;
    kind?: string;
    note?: string;
    ref?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    await requireAdmin(userId);
    const amount = Math.round(data.amountCents);
    if (amount <= 0) throw new Error("Top-up amount must be positive.");
    return recordFloatMovement({
      accountId: data.accountId,
      kind: data.kind || "topup",
      amountCents: amount,
      note: data.note,
      ref: data.ref,
      actorId: userId,
    });
  });

export const floatAdjustFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    accountId: string;
    amountCents: number;
    kind?: string;
    note?: string;
    ref?: string;
  }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    await requireAdmin(userId);
    return recordFloatMovement({
      accountId: data.accountId,
      kind: data.kind || "adjustment",
      amountCents: Math.round(data.amountCents),
      note: data.note,
      ref: data.ref,
      actorId: userId,
    });
  });

export const floatAccountMetaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    id: string;
    label?: string;
    identifier?: string;
    currency?: string;
    lowThresholdCents?: number;
    notes?: string;
    active?: boolean;
  }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await updateFloatAccountMeta(data);
    return { ok: true };
  });

export const floatCreateAccountFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    kind: string;
    label: string;
    identifier?: string;
    currency?: string;
    lowThresholdCents?: number;
  }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    const id = await createFloatAccount(data);
    return { id };
  });

export const floatTopupsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { accountId?: string; limit?: number } = {}) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    return listFloatTopups(data?.accountId, data?.limit);
  });

/** Sends an M-Pesa STK prompt to the customer's phone for a Till or Paybill float account. */
export const initiateFloatTopupFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { accountId: string; amountKes: number; phone: string }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any).userId as string;
    await requireAdmin(userId);
    const sql = await getSql();

    const kes = Math.round(Number(data.amountKes));
    if (!Number.isFinite(kes) || kes < 1 || kes > 250000) {
      throw new Error("Enter an amount between KES 1 and KES 250,000.");
    }
    const phone = text(data.phone).replace(/\D/g, "");
    if (phone.length < 9 || phone.length > 12) {
      throw new Error("Enter the M-Pesa phone number that will receive the prompt.");
    }

    const acc = await sql`select id, kind, identifier, active from float_accounts where id = ${text(data.accountId)}`;
    const account = acc[0];
    if (!account || !flag(account.active)) throw new Error("Choose an active float account.");
    if (!["mpesa_till", "mpesa_paybill"].includes(text(account.kind))) {
      throw new Error("M-Pesa top-ups go to a Till or Paybill account.");
    }

    const { getMpesaConfigFromSettings, stkPush } = await import("./mpesa");
    const cfg = await getMpesaConfigFromSettings();
    if (!cfg.enabled || !cfg.shortcode) throw new Error("M-Pesa is not enabled. Turn it on in Settings first.");
    const numbersOnAccount = text(account.identifier).split(/\D+/);
    if (!numbersOnAccount.includes(cfg.shortcode)) {
      throw new Error(
        `This account's number does not match the M-Pesa shortcode ${cfg.shortcode}. Update the account details first.`,
      );
    }

    const origin = (typeof process !== "undefined" && process.env.BETTER_AUTH_URL) || "";
    const callbackUrl = `${origin.replace(/\/$/, "")}/api/mpesa/stk-callback`;
    const push = await stkPush(cfg, phone, kes, "FLOATTOPUP", "Float top-up", callbackUrl);
    if (!push.checkoutRequestId) throw new Error("M-Pesa did not return a checkout reference. Try again.");

    const id = crypto.randomUUID();
    await sql`
      insert into float_topups (id, account_id, phone, amount_cents, checkout_request_id, status, created_by)
      values (${id}, ${text(account.id)}, ${phone}, ${kes * 100}, ${push.checkoutRequestId}, 'pending', ${userId})
    `;
    return { id, checkoutRequestId: push.checkoutRequestId, amountKes: kes, shortcode: cfg.shortcode };
  });
