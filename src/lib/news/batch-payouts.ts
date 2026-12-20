/**
 * Eligible payout export (CSV/Excel), batch pay-all, tax withholding, fail → reverse.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getMpesaConfigFromSettings, b2cPayout } from "./mpesa";
import { createNotification } from "./reader";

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
function clean(s: string, max: number) {
  return s.trim().replace(/\s+/g, " ").slice(0, max);
}

async function requireAdmin(sql: any, userId: string) {
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  if (!rows[0] || !["admin", "super_admin", "accountant"].includes(text(rows[0].role))) {
    throw new Error("Admin or accountant only.");
  }
}

export type EarningsTaxSettings = {
  enabled: boolean;
  rateBps: number;
  label: string;
  country: string;
  note: string;
  minPayoutCents: number;
  currency: string;
  payoutDay: number;
};

export async function getEarningsTaxSettings(): Promise<EarningsTaxSettings> {
  const sql = await getSql();
  try {
    const rows = await sql`
      select earnings_tax_enabled, earnings_tax_rate_bps, earnings_tax_label,
        earnings_tax_country, earnings_tax_note, min_payout_cents, currency, payout_day
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    return {
      enabled: flag(r.earnings_tax_enabled),
      rateBps: Math.min(5000, Math.max(0, num(r.earnings_tax_rate_bps) || 500)),
      label: text(r.earnings_tax_label) || "Withholding tax",
      country: text(r.earnings_tax_country) || "KE",
      note: text(r.earnings_tax_note) || "",
      minPayoutCents: num(r.min_payout_cents) || 200000,
      currency: text(r.currency) || "KES",
      payoutDay: Math.min(28, Math.max(1, num(r.payout_day) || 28)),
    };
  } catch {
    return {
      enabled: false,
      rateBps: 500,
      label: "Withholding tax",
      country: "KE",
      note: "",
      minPayoutCents: 200000,
      currency: "KES",
      payoutDay: 28,
    };
  }
}

export async function saveEarningsTaxSettings(
  adminId: string,
  input: Partial<EarningsTaxSettings>,
) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  await sql`
    update site_settings set
      earnings_tax_enabled = ${Boolean(input.enabled)},
      earnings_tax_rate_bps = ${Math.min(5000, Math.max(0, num(input.rateBps) || 0))},
      earnings_tax_label = ${clean(input.label || "Withholding tax", 80)},
      earnings_tax_country = ${clean(input.country || "KE", 8)},
      earnings_tax_note = ${clean(input.note || "", 500)},
      updated_at = now()
    where id = 1
  `;
  return "Earnings tax settings saved.";
}

function taxSplit(grossCents: number, rateBps: number, enabled: boolean) {
  if (!enabled || rateBps <= 0 || grossCents <= 0) {
    return { grossCents, taxCents: 0, netCents: grossCents, rateBps: 0 };
  }
  const taxCents = Math.floor((grossCents * rateBps) / 10000);
  const netCents = Math.max(0, grossCents - taxCents);
  return { grossCents, taxCents, netCents, rateBps };
}

async function userBalanceCents(sql: any, userId: string) {
  const earned = await sql`
    select coalesce(sum(amount_cents), 0)::int as s from earnings
    where user_id = ${userId}
      and coalesce(status, 'available') = 'available'
      and coalesce(reverse_reason, '') = ''
  `;
  const paid = await sql`
    select coalesce(sum(amount_cents), 0)::int as s from payouts
    where user_id = ${userId}
      and status in ('pending', 'approved', 'processing', 'paid', 'complete', 'scheduled', 'sent')
  `;
  return Math.max(0, num(earned[0]?.s) - num(paid[0]?.s));
}

function parseDestination(method: string, detailsRaw: string) {
  let details: any = {};
  try {
    details = typeof detailsRaw === "string" ? JSON.parse(detailsRaw || "{}") : detailsRaw || {};
  } catch {
    details = { raw: detailsRaw };
  }
  const phone =
    text(details.phone) ||
    text(details.mpesa) ||
    text(details.msisdn) ||
    text(details.number) ||
    (method === "mpesa" ? text(detailsRaw) : "");
  return {
    method: method || "other",
    phone: phone.replace(/\D/g, "").replace(/^0/, "254"),
    bank: text(details.bank) || text(details.account) || "",
    paypal: text(details.email) || text(details.paypal) || "",
    raw: details,
  };
}

export type EligiblePayoutRow = {
  userId: string;
  name: string;
  handle: string;
  role: string;
  method: string;
  destination: string;
  phone: string;
  balanceCents: number;
  grossCents: number;
  taxCents: number;
  netCents: number;
  taxRateBps: number;
  currency: string;
  eligible: boolean;
  issue: string;
};

export async function listEligibleForPayout(): Promise<{
  tax: EarningsTaxSettings;
  rows: EligiblePayoutRow[];
}> {
  const sql = await getSql();
  const tax = await getEarningsTaxSettings();
  const people = await sql`
    select user_id, display_name, handle, role, payment_method, payment_details, status, social_banned
    from profiles
    where coalesce(status, 'active') = 'active'
      and coalesce(social_banned, false) = false
      and user_id <> 'desk'
      and coalesce(payment_method, '') <> ''
  `;
  const rows: EligiblePayoutRow[] = [];
  for (const p of people) {
    const bal = await userBalanceCents(sql, text(p.user_id));
    if (bal < tax.minPayoutCents) continue;
    const dest = parseDestination(text(p.payment_method), text(p.payment_details));
    const split = taxSplit(bal, tax.rateBps, tax.enabled);
    let issue = "";
    if (dest.method === "mpesa" && (!dest.phone || dest.phone.length < 10)) {
      issue = "Invalid M-Pesa phone";
    }
    if (!dest.method) issue = "No payment method";
    rows.push({
      userId: text(p.user_id),
      name: text(p.display_name),
      handle: text(p.handle),
      role: text(p.role),
      method: dest.method,
      destination:
        dest.phone ||
        dest.paypal ||
        dest.bank ||
        JSON.stringify(dest.raw).slice(0, 80),
      phone: dest.phone,
      balanceCents: bal,
      grossCents: split.grossCents,
      taxCents: split.taxCents,
      netCents: split.netCents,
      taxRateBps: split.rateBps,
      currency: tax.currency,
      eligible: !issue && split.netCents > 0,
      issue,
    });
  }
  rows.sort((a, b) => b.balanceCents - a.balanceCents);
  return { tax, rows };
}

/** CSV suitable for Excel (UTF-8 BOM). */
export function eligibleToCsv(rows: EligiblePayoutRow[], currency: string) {
  const header = [
    "user_id",
    "name",
    "handle",
    "role",
    "method",
    "destination",
    "balance",
    "gross",
    "tax",
    "net",
    "tax_rate_pct",
    "currency",
    "eligible",
    "issue",
  ];
  const lines = [header.join(",")];
  for (const r of rows) {
    const cells = [
      r.userId,
      csv(r.name),
      csv(r.handle),
      r.role,
      r.method,
      csv(r.destination),
      (r.balanceCents / 100).toFixed(2),
      (r.grossCents / 100).toFixed(2),
      (r.taxCents / 100).toFixed(2),
      (r.netCents / 100).toFixed(2),
      (r.taxRateBps / 100).toFixed(2),
      currency,
      r.eligible ? "yes" : "no",
      csv(r.issue),
    ];
    lines.push(cells.join(","));
  }
  return "\uFEFF" + lines.join("\n");
}

function csv(s: string) {
  const v = String(s || "");
  if (/[",\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
  return v;
}

/**
 * Pay all eligible users in one batch.
 * Creates payout rows (pending → processing → paid | failed).
 * On failure: payout marked failed, balance remains (payout amount not counted as paid).
 */
export async function payAllEligible(
  adminId: string,
  opts: { onlyEligible?: boolean; dryRun?: boolean } = {},
) {
  const sql = await getSql();
  await requireAdmin(sql, adminId);
  const { tax, rows } = await listEligibleForPayout();
  const targets = opts.onlyEligible !== false ? rows.filter((r) => r.eligible) : rows.filter((r) => r.netCents > 0);

  const batchId = crypto.randomUUID();
  let paid = 0;
  let failed = 0;
  let gross = 0;
  let taxSum = 0;
  let netSum = 0;
  const results: { userId: string; name: string; status: string; detail: string }[] = [];

  if (opts.dryRun) {
    return {
      batchId: "dry-run",
      paid: 0,
      failed: 0,
      total: targets.length,
      grossCents: targets.reduce((s, r) => s + r.grossCents, 0),
      taxCents: targets.reduce((s, r) => s + r.taxCents, 0),
      netCents: targets.reduce((s, r) => s + r.netCents, 0),
      results: targets.map((r) => ({
        userId: r.userId,
        name: r.name,
        status: r.eligible ? "would_pay" : "would_skip",
        detail: r.issue || `net ${(r.netCents / 100).toFixed(2)} ${tax.currency}`,
      })),
    };
  }

  await sql`
    insert into payout_batches (id, created_by, status, total_users, gross_cents, tax_cents, net_cents)
    values (
      ${batchId}, ${adminId}, 'processing', ${targets.length},
      ${targets.reduce((s, r) => s + r.grossCents, 0)},
      ${targets.reduce((s, r) => s + r.taxCents, 0)},
      ${targets.reduce((s, r) => s + r.netCents, 0)}
    )
  `;

  let mpesaCfg: Awaited<ReturnType<typeof getMpesaConfigFromSettings>> | null = null;
  try {
    mpesaCfg = await getMpesaConfigFromSettings();
  } catch {
    mpesaCfg = null;
  }

  const period = new Date().toISOString().slice(0, 7);
  const publicBase = process.env.PUBLIC_APP_URL || process.env.APP_URL || "";

  for (const row of targets) {
    const payoutId = crypto.randomUUID();
    const detail = tax.enabled
      ? `Batch ${batchId.slice(0, 8)} · gross ${(row.grossCents / 100).toFixed(2)} · ${tax.label} ${(row.taxCents / 100).toFixed(2)} (${(row.taxRateBps / 100).toFixed(1)}%) · net ${(row.netCents / 100).toFixed(2)}`
      : `Batch ${batchId.slice(0, 8)} · net ${(row.netCents / 100).toFixed(2)}`;

    try {
      // Lock balance by inserting payout as processing (counts against available)
      await sql`
        insert into payouts (
          id, user_id, amount_cents, method, status, period, detail,
          gross_cents, tax_cents, tax_rate_bps, net_cents, batch_id
        ) values (
          ${payoutId}, ${row.userId}, ${row.netCents}, ${row.method}, 'processing', ${period}, ${detail},
          ${row.grossCents}, ${row.taxCents}, ${row.taxRateBps}, ${row.netCents}, ${batchId}
        )
      `;

      {
        const { dispatchPayout } = await import("./payment-gateways");
        const dest: Record<string, string> = {
          phone: row.phone,
          mpesa: row.phone,
          ...Object.fromEntries(
            Object.entries((row as any).rawDest || {}).map(([k, v]) => [k, String(v ?? "")]),
          ),
        };
        // parse destination string into fields when needed
        if (row.method === "paypal") dest.paypalEmail = row.destination;
        if (row.method === "wise") dest.email = row.destination;
        if (row.method === "usdt") dest.walletAddress = row.destination;

        const sent = await dispatchPayout({
          method: row.method,
          netCents: row.netCents,
          currency: tax.currency,
          destination: dest,
          reference: `ll-${period}-${payoutId.slice(0, 8)}`,
        });

        const isManual = sent.detail.toLowerCase().includes("manual");
        if (sent.ok && !isManual) {
          await sql`update payouts set status = 'paid', detail = ${detail + " · " + sent.detail} where id = ${payoutId}`;
          paid += 1;
          gross += row.grossCents;
          taxSum += row.taxCents;
          netSum += row.netCents;
          results.push({ userId: row.userId, name: row.name, status: "paid", detail: sent.detail });
          try {
            await createNotification(
              row.userId,
              "payout",
              "Payout sent",
              `Net ${(row.netCents / 100).toFixed(2)} ${tax.currency} via ${row.method}${row.taxCents ? ` (tax ${(row.taxCents / 100).toFixed(2)})` : ""}.`,
              "/earn",
            );
          } catch { /* */ }
        } else if (sent.ok && isManual) {
          await sql`update payouts set status = 'approved', detail = ${detail + " · " + sent.detail} where id = ${payoutId}`;
          paid += 1;
          gross += row.grossCents;
          taxSum += row.taxCents;
          netSum += row.netCents;
          results.push({ userId: row.userId, name: row.name, status: "approved_manual", detail: sent.detail });
        } else {
          await sql`
            update payouts set
              status = 'failed',
              failure_reason = ${sent.detail.slice(0, 500)},
              reversed_at = now()
            where id = ${payoutId}
          `;
          failed += 1;
          results.push({ userId: row.userId, name: row.name, status: "failed_reversed", detail: sent.detail.slice(0, 200) });
          try {
            await createNotification(
              row.userId,
              "payout",
              "Payout failed — balance restored",
              `Transfer issue: ${sent.detail.slice(0, 120)}. Your balance was not deducted.`,
              "/earn",
            );
          } catch { /* */ }
        }
      }
    } catch (e: any) {
      failed += 1;
      results.push({
        userId: row.userId,
        name: row.name,
        status: "error",
        detail: String(e?.message || e).slice(0, 200),
      });
      // Ensure no orphan processing row locks balance
      try {
        await sql`
          update payouts set status = 'failed', failure_reason = ${String(e?.message || e).slice(0, 500)}, reversed_at = now()
          where id = ${payoutId} and status = 'processing'
        `;
      } catch {
        /* */
      }
    }
  }

  const status = failed === 0 ? "completed" : paid === 0 ? "failed" : "partial";
  await sql`
    update payout_batches set
      status = ${status},
      paid_users = ${paid},
      failed_users = ${failed},
      gross_cents = ${gross},
      tax_cents = ${taxSum},
      net_cents = ${netSum},
      finished_at = now(),
      detail = ${`Paid ${paid}, failed ${failed}`}
    where id = ${batchId}
  `;

  return {
    batchId,
    paid,
    failed,
    total: targets.length,
    grossCents: gross,
    taxCents: taxSum,
    netCents: netSum,
    results,
  };
}

// ── Server functions ───────────────────────────────────────────────

export const earningsTaxSettingsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    return getEarningsTaxSettings();
  });

export const saveEarningsTaxSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: any) => d)
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return saveEarningsTaxSettings(context.userId, data);
  });

export const listEligiblePayoutsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    const sql = await getSql();
    await requireAdmin(sql, context.userId);
    return listEligibleForPayout();
  });

export const exportEligiblePayoutsCsvFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!context.userId) throw new Error("Sign in");
    const sql = await getSql();
    await requireAdmin(sql, context.userId);
    const { tax, rows } = await listEligibleForPayout();
    return { filename: `eligible-payouts-${new Date().toISOString().slice(0, 10)}.csv`, csv: eligibleToCsv(rows, tax.currency), count: rows.length };
  });

export const payAllEligibleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator((d: { dryRun?: boolean } = {}) => d || {})
  .handler(async ({ context, data }) => {
    if (!context.userId) throw new Error("Sign in");
    return payAllEligible(context.userId, { dryRun: Boolean(data?.dryRun), onlyEligible: true });
  });
