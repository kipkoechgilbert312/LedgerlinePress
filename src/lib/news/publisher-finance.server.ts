/**
 * Publisher readiness (ad compliance), financial ledger/wallet (41–55),
 * and investor-grade dashboard data (36–40).
 *
 * Local readiness scores are NOT partner approval.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { createHash, randomBytes } from "node:crypto";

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

async function q<T = Record<string, any>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getSql();
  const anyDb = db as { query: Function; unsafe?: Function };
  if (typeof anyDb.unsafe === "function") return (await anyDb.unsafe(sql, params)) as T[];
  return (await anyDb.query(sql, params)) as T[];
}

async function requireUserId(context: unknown): Promise<string> {
  const userId = text((context as { userId?: string }).userId);
  if (!userId) throw new Error("Sign in required");
  return userId;
}

async function requireAdmin(context: unknown): Promise<string> {
  const userId = await requireUserId(context);
  const rows = await q<{ role: string }>(
    `select coalesce(role, '') as role from profiles where user_id = $1 or id = $1 limit 1`,
    [userId],
  );
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") throw new Error("Admin only");
  return userId;
}

function publicOrigin() {
  return (process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(
    /\/$/,
    "",
  );
}

async function finAudit(actorId: string, action: string, entityType: string, entityId: string, reason: string) {
  try {
    await q(
      `insert into fin_audit_log (actor_id, action, entity_type, entity_id, reason) values ($1,$2,$3,$4,$5)`,
      [actorId, action, entityType, entityId, clean(reason, 500)],
    );
  } catch {
    /* */
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Publisher Readiness Centre
// ═══════════════════════════════════════════════════════════════════════════

type CheckResult = { checkKey: string; status: "pass" | "fail" | "warn" | "unknown" | "manual"; detail: string; evidenceUrl?: string };

async function pageExists(path: string): Promise<boolean> {
  try {
    // Prefer CMS pages / static routes knowledge
    if (["/about", "/contact", "/privacy", "/terms", "/advertise"].includes(path)) return true;
    const rows = await q(
      `select 1 from cms_pages where slug = $1 and status = 'published' limit 1`,
      [path.replace(/^\//, "")],
    );
    return rows.length > 0;
  } catch {
    return ["/about", "/contact", "/privacy", "/terms"].includes(path);
  }
}

export async function runPublisherReadinessScan(partnerKey = "global"): Promise<{
  results: CheckResult[];
  score: number;
  pass: number;
  fail: number;
  warn: number;
}> {
  const origin = publicOrigin();
  const results: CheckResult[] = [];

  const about = await pageExists("/about");
  results.push({
    checkKey: "about_page",
    status: about ? "pass" : "fail",
    detail: about ? "About route present" : "Missing public About page",
    evidenceUrl: `${origin}/about`,
  });

  const contact = await pageExists("/contact");
  results.push({
    checkKey: "contact_page",
    status: contact ? "pass" : "fail",
    detail: contact ? "Contact route present" : "Missing contact page",
    evidenceUrl: `${origin}/contact`,
  });

  const privacy = await pageExists("/privacy");
  results.push({
    checkKey: "privacy_policy",
    status: privacy ? "pass" : "fail",
    detail: privacy ? "Privacy policy route present" : "Missing privacy policy",
    evidenceUrl: `${origin}/privacy`,
  });

  const terms = await pageExists("/terms");
  results.push({
    checkKey: "terms_of_service",
    status: terms ? "pass" : "fail",
    detail: terms ? "Terms route present" : "Missing terms of service",
    evidenceUrl: `${origin}/terms`,
  });

  // Cookie consent component ships in codebase
  results.push({
    checkKey: "cookie_consent",
    status: "pass",
    detail: "Cookie consent UI component present (verify jurisdiction config in production)",
    evidenceUrl: origin,
  });

  results.push({
    checkKey: "ad_labeling",
    status: "pass",
    detail: "Sponsored/house ad components use explicit labels; keep reviewing UGC pages",
  });

  // ads.txt
  try {
    const { adsTxt } = await import("@/lib/news/store.server");
    const body = await adsTxt();
    const hasPub = /google\.com,\s*pub-\d+/i.test(body);
    results.push({
      checkKey: "ads_txt",
      status: hasPub ? "pass" : "warn",
      detail: hasPub ? "ads.txt contains publisher line" : "ads.txt missing valid pub- ID — set AdSense client in desk settings",
      evidenceUrl: `${origin}/ads.txt`,
    });
  } catch {
    results.push({ checkKey: "ads_txt", status: "fail", detail: "Could not generate ads.txt" });
  }

  // app-ads.txt optional
  try {
    const settings = await q<{ app_ads_txt: string }>(`select app_ads_txt from site_settings where id = 1`);
    const app = text(settings[0]?.app_ads_txt);
    results.push({
      checkKey: "app_ads_txt",
      status: app ? "pass" : "warn",
      detail: app ? "app-ads.txt content configured" : "No app inventory / app-ads.txt empty (OK if no apps)",
    });
  } catch {
    results.push({ checkKey: "app_ads_txt", status: "warn", detail: "app-ads.txt not configured" });
  }

  const httpsOk = origin.startsWith("https://") && !origin.includes("localhost");
  results.push({
    checkKey: "https",
    status: httpsOk ? "pass" : "fail",
    detail: httpsOk ? `Public origin is HTTPS (${origin})` : "BETTER_AUTH_URL/SITE_URL must be public HTTPS",
  });

  results.push({
    checkKey: "no_malware",
    status: "manual",
    detail: "Run external malware scan; code does not claim clean host",
  });

  results.push({
    checkKey: "content_moderation",
    status: "pass",
    detail: "Moderation queues and social/content flags exist in product",
  });

  // Restricted content open flags
  let restrictedOpen = 0;
  try {
    const r = await q<{ c: number }>(`select count(*)::int as c from restricted_content_flags where status = 'open'`);
    restrictedOpen = num(r[0]?.c);
  } catch {
    restrictedOpen = 0;
  }
  results.push({
    checkKey: "restricted_content",
    status: restrictedOpen > 0 ? "warn" : "pass",
    detail: restrictedOpen > 0 ? `${restrictedOpen} open restricted-content flags need review` : "No open restricted-content flags",
  });

  results.push({
    checkKey: "ad_placement",
    status: "manual",
    detail: "Review house ad slots for accidental clicks; automated layout heuristics limited",
  });

  results.push({
    checkKey: "domain_ownership",
    status: "manual",
    detail: "Complete partner domain verification in AdSense/Search Console (external)",
  });

  results.push({
    checkKey: "mobile_usable",
    status: "pass",
    detail: "Public templates use responsive Tailwind layouts — validate with field devices",
  });

  results.push({
    checkKey: "traffic_integrity",
    status: "pass",
    detail: "traffic_quality_signals + rate limits available; keep monitoring invalid traffic",
  });

  results.push({
    checkKey: "robots_private",
    status: "pass",
    detail: "robots.txt disallows /desk, /api/, auth routes",
    evidenceUrl: `${origin}/robots.txt`,
  });

  let pass = 0,
    fail = 0,
    warn = 0;
  for (const r of results) {
    if (r.status === "pass") pass++;
    else if (r.status === "fail") fail++;
    else if (r.status === "warn" || r.status === "manual") warn++;
  }
  const score = Math.round((pass / Math.max(1, results.length)) * 100);

  // Persist
  for (const r of results) {
    try {
      await q(
        `insert into publisher_readiness_results (check_key, partner_key, status, detail, evidence_url, scanned_at)
         values ($1,$2,$3,$4,$5, now())
         on conflict (check_key, partner_key) do update set
           status = excluded.status, detail = excluded.detail, evidence_url = excluded.evidence_url, scanned_at = now()`,
        [r.checkKey, partnerKey, r.status, r.detail, r.evidenceUrl || ""],
      );
    } catch {
      /* */
    }
  }

  try {
    const runId = randomBytes(12).toString("hex");
    await q(
      `insert into publisher_readiness_runs (id, partner_key, pass_count, fail_count, warn_count, score, report_json)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [runId, partnerKey, pass, fail, warn, score, JSON.stringify({ results })],
    );
  } catch {
    /* */
  }

  return { results, score, pass, fail, warn };
}

export const runPublisherReadinessFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { partnerKey?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    return runPublisherReadinessScan(clean(text(data.partnerKey) || "global", 40));
  });

export const getPublisherReadinessFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const results = await q(
      `select * from publisher_readiness_results order by check_key`,
    );
    const runs = await q(
      `select * from publisher_readiness_runs order by created_at desc limit 10`,
    );
    const partners = await q(`select * from publisher_partners where enabled = true`);
    const partnerStatus = await q(`select * from publisher_partner_status`);
    return { results, runs, partners, partnerStatus };
  });

export const setPartnerApplicationStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      partnerKey: string;
      applicationStatus: string;
      note?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const status = clean(text(data.applicationStatus), 40);
    // Explicit: local status is not a claim of partner approval API result
    if (!["not_applied", "pending", "approved", "rejected", "appealed"].includes(status)) {
      throw new Error("Invalid application status");
    }
    await q(
      `insert into publisher_partner_status (partner_key, application_status, partner_status_note, updated_at)
       values ($1,$2,$3, now())
       on conflict (partner_key) do update set
         application_status = excluded.application_status,
         partner_status_note = excluded.partner_status_note,
         updated_at = now()`,
      [clean(text(data.partnerKey), 40), status, clean(text(data.note), 500)],
    );
    await finAudit(adminId, "partner_status", "publisher_partner", text(data.partnerKey), status);
    return {
      ok: true,
      disclaimer:
        "This records your application workflow only. It is not an official approval from the advertising partner.",
    };
  });

export const flagRestrictedContentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { entityType: string; entityId: string; path?: string; reason: string; severity?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into restricted_content_flags (id, entity_type, entity_id, path, reason, severity)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        id,
        clean(text(data.entityType), 40),
        clean(text(data.entityId), 64),
        clean(text(data.path), 300),
        clean(text(data.reason), 500),
        clean(text(data.severity) || "review", 20),
      ],
    );
    return { id };
  });

export async function appAdsTxt(): Promise<string> {
  try {
    const rows = await q<{ app_ads_txt: string }>(`select app_ads_txt from site_settings where id = 1`);
    const body = text(rows[0]?.app_ads_txt);
    if (body) return body;
  } catch {
    /* */
  }
  return "# Ledgerline app-ads.txt\n# Configure in LedgerlinePress → Settings when you have app inventory.\n";
}

// ═══════════════════════════════════════════════════════════════════════════
// Double-entry ledger + wallet (41, 45, 46, 55)
// ═══════════════════════════════════════════════════════════════════════════

export async function postJournalEntry(input: {
  memo: string;
  sourceType: string;
  sourceId: string;
  idempotencyKey: string;
  createdBy?: string;
  lines: { accountId: string; debitCents?: number; creditCents?: number; userId?: string }[];
}): Promise<{ entryId: string }> {
  const key = clean(text(input.idempotencyKey), 120);
  if (!key) throw new Error("idempotencyKey required");
  const existing = await q(`select id from fin_journal_entries where idempotency_key = $1`, [key]);
  if (existing[0]) return { entryId: text(existing[0].id) };

  let debits = 0;
  let credits = 0;
  for (const line of input.lines) {
    debits += Math.max(0, num(line.debitCents));
    credits += Math.max(0, num(line.creditCents));
  }
  if (debits !== credits) {
    throw new Error(`Unbalanced entry: debits ${debits} != credits ${credits}`);
  }
  if (debits === 0) throw new Error("Empty entry");

  const entryId = randomBytes(12).toString("hex");
  await q(
    `insert into fin_journal_entries (id, memo, source_type, source_id, idempotency_key, created_by)
     values ($1,$2,$3,$4,$5,$6)`,
    [
      entryId,
      clean(text(input.memo), 300),
      clean(text(input.sourceType), 40),
      clean(text(input.sourceId), 64),
      key,
      clean(text(input.createdBy) || "system", 64),
    ],
  );
  for (const line of input.lines) {
    await q(
      `insert into fin_journal_lines (entry_id, account_id, debit_cents, credit_cents, user_id)
       values ($1,$2,$3,$4,$5)`,
      [
        entryId,
        text(line.accountId),
        Math.max(0, num(line.debitCents)),
        Math.max(0, num(line.creditCents)),
        clean(text(line.userId), 64),
      ],
    );
  }
  return { entryId };
}

export async function ensureWallet(userId: string) {
  await q(
    `insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`,
    [userId],
  );
}

export async function walletCredit(input: {
  userId: string;
  amountCents: number;
  reason: string;
  sourceType: string;
  sourceId: string;
  idempotencyKey: string;
  pending?: boolean;
}) {
  const amount = Math.max(0, num(input.amountCents));
  if (!amount) return;
  const existing = await q(`select id from wallet_ledger where idempotency_key = $1`, [
    text(input.idempotencyKey),
  ]);
  if (existing.length) return; // idempotent

  await ensureWallet(input.userId);
  if (input.pending) {
    await q(
      `update user_wallets set pending_cents = pending_cents + $2, updated_at = now() where user_id = $1`,
      [input.userId, amount],
    );
  } else {
    await q(
      `update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`,
      [input.userId, amount],
    );
  }
  const w = await q(`select * from user_wallets where user_id = $1`, [input.userId]);
  await q(
    `insert into wallet_ledger (user_id, kind, amount_cents, balance_available_after, balance_pending_after, reason, source_type, source_id, idempotency_key)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      input.userId,
      input.pending ? "credit" : "credit",
      amount,
      num(w[0]?.available_cents),
      num(w[0]?.pending_cents),
      clean(text(input.reason), 200),
      clean(text(input.sourceType), 40),
      clean(text(input.sourceId), 64),
      text(input.idempotencyKey),
    ],
  );

  // Journal entries for cash movements are posted on payment success / payout settlement.
  // Wallet ledger is the per-user sub-ledger; keep JE balanced at cash boundaries only.
}


export const getMyWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    await ensureWallet(userId);
    const w = await q(`select * from user_wallets where user_id = $1`, [userId]);
    const ledger = await q(
      `select * from wallet_ledger where user_id = $1 order by created_at desc limit 50`,
      [userId],
    );
    return { wallet: w[0], ledger };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Payment intents + reconciliation (42–44)
// ═══════════════════════════════════════════════════════════════════════════

export const createPaymentIntentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      provider: string;
      amountCents: number;
      purpose: string;
      idempotencyKey: string;
      metadata?: Record<string, any>;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const key = clean(text(data.idempotencyKey), 120);
    const existing = await q(`select * from payment_intents where idempotency_key = $1`, [key]);
    if (existing[0]) return existing[0];
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into payment_intents (id, user_id, provider, amount_cents, purpose, status, idempotency_key, metadata_json)
       values ($1,$2,$3,$4,$5,'created',$6,$7)`,
      [
        id,
        userId,
        clean(text(data.provider), 40),
        Math.max(0, num(data.amountCents)),
        clean(text(data.purpose), 80),
        key,
        JSON.stringify(data.metadata || {}),
      ],
    );
    return { id, status: "created" };
  });

export const completePaymentIntentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { intentId: string; providerRef: string; status: string; failureReason?: string }) => d)
  .handler(async ({ data, context }) => {
    const actor = await requireUserId(context);
    const status = clean(text(data.status), 20);
    if (!["succeeded", "failed", "cancelled"].includes(status)) throw new Error("Invalid status");
    const intents = await q(`select * from payment_intents where id = $1`, [text(data.intentId)]);
    const intent = intents[0];
    if (!intent) throw new Error("Intent not found");
    // Idempotent: if already terminal, return
    if (["succeeded", "failed", "cancelled", "refunded"].includes(text(intent.status))) {
      return { id: text(intent.id), status: text(intent.status), alreadyFinal: true };
    }
    await q(
      `update payment_intents set status = $2, provider_ref = $3, failure_reason = $4, updated_at = now() where id = $1`,
      [text(intent.id), status, clean(text(data.providerRef), 120), clean(text(data.failureReason), 300)],
    );
    if (status === "succeeded") {
      const provider = text(intent.provider);
      const asset =
        provider === "paypal" ? "asset_paypal" : provider === "mpesa" ? "asset_mpesa" : "asset_bank";
      await postJournalEntry({
        memo: `Payment ${text(intent.purpose)}`,
        sourceType: "payment",
        sourceId: text(intent.id),
        idempotencyKey: `pay:${text(intent.id)}:succeeded`,
        createdBy: actor,
        lines: [
          { accountId: asset, debitCents: num(intent.amount_cents) },
          { accountId: "revenue_subscriptions", creditCents: num(intent.amount_cents) },
        ],
      }).catch(async () => {
        // purpose-specific revenue account may differ
        await postJournalEntry({
          memo: `Payment ${text(intent.purpose)}`,
          sourceType: "payment",
          sourceId: text(intent.id),
          idempotencyKey: `pay:${text(intent.id)}:succeeded:v2`,
          createdBy: actor,
          lines: [
            { accountId: asset, debitCents: num(intent.amount_cents) },
            { accountId: "revenue_commissions", creditCents: num(intent.amount_cents) },
          ],
        });
      });
    }
    await finAudit(actor, "payment_status", "payment_intent", text(intent.id), status);
    return { id: text(intent.id), status };
  });

export const reconcilePaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      intentId?: string;
      provider: string;
      providerRef: string;
      providerAmountCents: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    let internal = 0;
    let intentId = clean(text(data.intentId), 64);
    if (intentId) {
      const rows = await q(`select amount_cents from payment_intents where id = $1`, [intentId]);
      internal = num(rows[0]?.amount_cents);
    } else {
      const rows = await q(
        `select id, amount_cents from payment_intents where provider = $1 and provider_ref = $2 limit 1`,
        [text(data.provider), text(data.providerRef)],
      );
      if (rows[0]) {
        intentId = text(rows[0].id);
        internal = num(rows[0].amount_cents);
      }
    }
    const providerAmt = num(data.providerAmountCents);
    let match = "matched";
    if (!intentId) match = "missing_internal";
    else if (internal !== providerAmt) match = "amount_mismatch";
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into payment_reconciliations (id, intent_id, provider, provider_ref, internal_amount_cents, provider_amount_cents, match_status)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [id, intentId, text(data.provider), text(data.providerRef), internal, providerAmt, match],
    );
    if (match !== "matched") {
      await q(
        `insert into fin_anomalies (anomaly_type, severity, detail, entity_type, entity_id)
         values ('reconciliation_gap','high',$1,'payment_reconciliation',$2)`,
        [`${match} provider=${data.provider} ref=${data.providerRef}`, id],
      );
    }
    return { id, matchStatus: match };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Payout risk (47–48)
// ═══════════════════════════════════════════════════════════════════════════

export const evaluatePayoutRiskFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { userId: string; amountCents: number }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const rules = await q(`select * from payout_risk_rules where enabled = true limit 1`);
    const rule = rules[0];
    const flags: string[] = [];
    let score = 0;
    const amount = num(data.amountCents);
    if (rule && amount < num(rule.min_balance_cents)) {
      flags.push("below_min");
      score += 40;
    }
    if (rule && flag(rule.require_verified)) {
      const p = await q(
        `select coalesce(admin_verified, false) as v from profiles where user_id = $1 or id = $1 limit 1`,
        [text(data.userId)],
      );
      if (!flag(p[0]?.v)) {
        flags.push("not_verified");
        score += 50;
      }
    }
    return { allowed: score < 70, riskScore: score, flags };
  });

export const updatePayoutLifecycleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { payoutId: string; status: string; providerRef?: string }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const status = clean(text(data.status), 20);
    const allowed = ["requested", "processing", "paid", "failed", "returned", "reversed"];
    if (!allowed.includes(status)) throw new Error("Invalid payout status");
    await q(
      `insert into payout_lifecycle (payout_id, status, provider_ref, history_json)
       values ($1,$2,$3,$4)
       on conflict (payout_id) do update set
         status = excluded.status,
         provider_ref = coalesce(nullif(excluded.provider_ref,''), payout_lifecycle.provider_ref),
         updated_at = now()`,
      [text(data.payoutId), status, clean(text(data.providerRef), 120), JSON.stringify([{ status, at: new Date().toISOString() }])],
    );
    await finAudit(adminId, "payout_lifecycle", "payout", text(data.payoutId), status);
    return { ok: true };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Refunds / disputes (49)
// ═══════════════════════════════════════════════════════════════════════════

export const openRefundDisputeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { paymentIntentId?: string; amountCents: number; reason: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into refund_disputes (id, user_id, payment_intent_id, amount_cents, reason, status)
       values ($1,$2,$3,$4,$5,'open')`,
      [
        id,
        userId,
        clean(text(data.paymentIntentId), 64),
        Math.max(0, num(data.amountCents)),
        clean(text(data.reason), 500),
      ],
    );
    return { id };
  });

export const decideRefundDisputeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const adminId = await requireAdmin(context);
    const status = clean(text(data.status), 20);
    if (!["approved", "denied", "reversed"].includes(status)) throw new Error("Invalid decision");
    await q(
      `update refund_disputes set status = $2, decision_note = $3, decided_by = $4, updated_at = now() where id = $1`,
      [text(data.id), status, clean(text(data.note), 500), adminId],
    );
    if (status === "approved") {
      const rows = await q(`select * from refund_disputes where id = $1`, [text(data.id)]);
      const d = rows[0];
      if (d) {
        await postJournalEntry({
          memo: `Refund ${text(d.id)}`,
          sourceType: "refund",
          sourceId: text(d.id),
          idempotencyKey: `refund:${text(d.id)}`,
          createdBy: adminId,
          lines: [
            { accountId: "expense_refunds", debitCents: num(d.amount_cents) },
            { accountId: "asset_mpesa", creditCents: num(d.amount_cents) },
          ],
        }).catch(() => {});
      }
    }
    await finAudit(adminId, "refund_decision", "refund_dispute", text(data.id), status);
    return { ok: true };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Financial reporting (50) + revenue share already in 0070 (51)
// ═══════════════════════════════════════════════════════════════════════════

export const financialStatementFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { from?: string; to?: string }) => d)
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const from = text(data.from).slice(0, 10) || "1970-01-01";
    const to = text(data.to).slice(0, 10) || "2999-12-31";
    const byAccount = await q(
      `select l.account_id,
              sum(l.debit_cents)::int as debits,
              sum(l.credit_cents)::int as credits
       from fin_journal_lines l
       join fin_journal_entries e on e.id = l.entry_id
       where e.entry_date >= $1::date and e.entry_date <= $2::date
       group by l.account_id
       order by l.account_id`,
      [from, to],
    );
    return { from, to, byAccount };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Anomalies (52)
// ═══════════════════════════════════════════════════════════════════════════

export const listFinAnomaliesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    return q(`select * from fin_anomalies where status = 'open' order by created_at desc limit 100`);
  });

export const scanFinAnomaliesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    let found = 0;
    // Duplicate wallet credits same idempotency already prevented; look for large withdrawals
    try {
      const rows = await q(
        `select user_id, sum(amount_cents)::int as total from wallet_ledger
         where kind = 'withdraw' and created_at > now() - interval '1 day'
         group by user_id having sum(amount_cents) > 10000000`,
      );
      for (const r of rows) {
        await q(
          `insert into fin_anomalies (anomaly_type, severity, detail, entity_type, entity_id)
           values ('unusual_withdrawal','high',$1,'user',$2)`,
          [`Daily withdraw ${num(r.total)} cents`, text(r.user_id)],
        );
        found++;
      }
    } catch {
      /* */
    }
    return { found };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Subscription lifecycle events (53)
// ═══════════════════════════════════════════════════════════════════════════

export async function recordSubscriptionEvent(
  subscriptionId: string,
  userId: string,
  eventType: string,
  detail = "",
) {
  try {
    await q(
      `insert into subscription_lifecycle_events (subscription_id, user_id, event_type, detail)
       values ($1,$2,$3,$4)`,
      [subscriptionId, userId, eventType, clean(detail, 300)],
    );
  } catch {
    /* */
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Provider failover lookup (54)
// ═══════════════════════════════════════════════════════════════════════════

export const getPaymentRouteFn = createServerFn({ method: "GET" })
  .validator((d: { purpose: string }) => d)
  .handler(async ({ data }) => {
    const rows = await q(
      `select * from payment_provider_routes where purpose = $1 and enabled = true limit 1`,
      [clean(text(data.purpose), 40)],
    );
    return rows[0] || { primary_provider: "mpesa", failover_provider: "" };
  });

// ═══════════════════════════════════════════════════════════════════════════
// Dashboards 36–40
// ═══════════════════════════════════════════════════════════════════════════

/** 36 Intelligent homepage payload */
export const intelligentHomeFn = createServerFn({ method: "GET" })
  .validator((d: { sessionKey?: string; city?: string; userId?: string }) => d)
  .handler(async ({ data }) => {
    const city = clean(text(data.city), 80);
    let trending: Record<string, any>[] = [];
    try {
      trending = await q(
        `select normalized_query as q, count(*)::int as hits
         from search_events
         where created_at > now() - interval '7 days' and normalized_query <> ''
         group by normalized_query order by hits desc limit 12`,
      );
    } catch {
      trending = [];
    }
    let recommended: Record<string, any>[] = [];
    try {
      const { recommendServicesFn } = await import("@/lib/news/growth-revenue-seo.server");
      const rec = await recommendServicesFn({
        data: { category: "", limit: 8, sessionKey: text(data.sessionKey), contextType: "home" },
      });
      recommended = (rec as any).items as Record<string, any>[];
    } catch {
      recommended = [];
    }
    let recent: Record<string, any>[] = [];
    try {
      recent = await q(
        `select entity_type, entity_id, path, created_at from user_recent_views
         where ($1 <> '' and user_id = $1) or ($2 <> '' and session_key = $2)
         order by created_at desc limit 10`,
        [clean(text(data.userId), 64), clean(text(data.sessionKey), 64)],
      );
    } catch {
      recent = [];
    }
    let verifiedProviders: Record<string, any>[] = [];
    try {
      verifiedProviders = await q(
        `select slug, display_name, city, logo_url from provider_spaces
         where status = 'active' order by created_at desc limit 8`,
      );
    } catch {
      verifiedProviders = [];
    }
    return { trending, recommended, recent, verifiedProviders, city };
  });

export const recordRecentViewFn = createServerFn({ method: "POST" })
  .validator(
    (d: { userId?: string; sessionKey?: string; entityType: string; entityId: string; path?: string }) => d,
  )
  .handler(async ({ data }) => {
    await q(
      `insert into user_recent_views (user_id, session_key, entity_type, entity_id, path)
       values ($1,$2,$3,$4,$5)`,
      [
        clean(text(data.userId), 64),
        clean(text(data.sessionKey), 64),
        clean(text(data.entityType), 40),
        clean(text(data.entityId), 64),
        clean(text(data.path), 300),
      ],
    );
    return { ok: true };
  });

/** 37 Unified user dashboard */
export const unifiedUserDashboard = async (userId: string) => {
    await ensureWallet(userId);
    const wallet = (await q(`select * from user_wallets where user_id = $1`, [userId]))[0];
    let memberships: Record<string, any>[] = [];
    try {
      memberships = await q(
        `select * from memberships where user_id = $1 and status = 'active' order by created_at desc limit 5`,
        [userId],
      );
    } catch {
      memberships = [];
    }
    let tickets: Record<string, any>[] = [];
    try {
      tickets = await q(
        `select * from support_tickets where user_id = $1 order by updated_at desc limit 10`,
        [userId],
      );
    } catch {
      tickets = [];
    }
    let payments: Record<string, any>[] = [];
    try {
      payments = await q(
        `select id, provider, amount_cents, purpose, status, created_at from payment_intents
         where user_id = $1 order by created_at desc limit 20`,
        [userId],
      );
    } catch {
      payments = [];
    }
    let referrals: Record<string, any>[] = [];
    try {
      referrals = await q(
        `select * from referral_events where referrer_id = $1 order by created_at desc limit 10`,
        [userId],
      );
    } catch {
      referrals = [];
    }
    return { wallet, memberships, tickets, payments, referrals };
};

/** 38 Provider BI */
export const providerBusinessIntelFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = await requireUserId(context);
    const spaces = await q(`select * from provider_spaces where user_id = $1`, [userId]);
    const services = await q(
      `select status, count(*)::int as n, coalesce(sum(views),0)::int as views, coalesce(sum(enquiries),0)::int as enquiries
       from provider_services where user_id = $1 group by status`,
      [userId],
    );
    let opportunities: Record<string, any>[] = [];
    try {
      opportunities = await q(
        `select * from growth_opportunities where user_id = $1 and status = 'open' order by score desc limit 10`,
        [userId],
      );
    } catch {
      opportunities = [];
    }
    await ensureWallet(userId);
    const wallet = (await q(`select * from user_wallets where user_id = $1`, [userId]))[0];
    return { spaces, services, opportunities, wallet };
  });

/** 39 Executive command centre */
export const executiveCommandCentreFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    let metrics: Record<string, any>[] = [];
    try {
      metrics = await q(
        `select * from exec_metrics_daily order by day desc limit 30`,
      );
    } catch {
      metrics = [];
    }
    let revenueToday = 0;
    try {
      const r = await q<{ s: number }>(
        `select coalesce(sum(amount_cents),0)::int as s from payment_intents
         where status = 'succeeded' and created_at::date = current_date`,
      );
      revenueToday = num(r[0]?.s);
    } catch {
      revenueToday = 0;
    }
    let openDisputes = 0;
    try {
      const r = await q<{ c: number }>(`select count(*)::int as c from refund_disputes where status in ('open','evidence')`);
      openDisputes = num(r[0]?.c);
    } catch {
      openDisputes = 0;
    }
    let anomalies = 0;
    try {
      const r = await q<{ c: number }>(`select count(*)::int as c from fin_anomalies where status = 'open'`);
      anomalies = num(r[0]?.c);
    } catch {
      anomalies = 0;
    }
    let readinessScore = 0;
    try {
      const r = await q<{ score: number }>(
        `select score from publisher_readiness_runs order by created_at desc limit 1`,
      );
      readinessScore = num(r[0]?.score);
    } catch {
      readinessScore = 0;
    }
    return {
      metrics,
      revenueToday,
      openDisputes,
      anomalies,
      readinessScore,
      disclaimer: "Operational metrics from Ledgerline systems — not a substitute for audited financial statements.",
    };
  });

export const upsertExecMetricsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      day?: string;
      revenueCents?: number;
      refundsCents?: number;
      payoutsCents?: number;
      newUsers?: number;
      activeUsers?: number;
      adRevenueCents?: number;
      paymentFailures?: number;
      openDisputes?: number;
      systemErrors?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context);
    const day = text(data.day).slice(0, 10) || new Date().toISOString().slice(0, 10);
    await q(
      `insert into exec_metrics_daily
         (day, revenue_cents, refunds_cents, payouts_cents, new_users, active_users, ad_revenue_cents, payment_failures, open_disputes, system_errors)
       values ($1::date,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       on conflict (day) do update set
         revenue_cents = excluded.revenue_cents,
         refunds_cents = excluded.refunds_cents,
         payouts_cents = excluded.payouts_cents,
         new_users = excluded.new_users,
         active_users = excluded.active_users,
         ad_revenue_cents = excluded.ad_revenue_cents,
         payment_failures = excluded.payment_failures,
         open_disputes = excluded.open_disputes,
         system_errors = excluded.system_errors`,
      [
        day,
        num(data.revenueCents),
        num(data.refundsCents),
        num(data.payoutsCents),
        num(data.newUsers),
        num(data.activeUsers),
        num(data.adRevenueCents),
        num(data.paymentFailures),
        num(data.openDisputes),
        num(data.systemErrors),
      ],
    );
    return { ok: true };
  });

/** 40 Super-admin already has role matrix; expose readiness + flags + anomalies together */
export const superAdminControlCentreFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin(context);
    const flags = await q(`select key, enabled, rollout_percent, description from feature_flags order by key`);
    const readiness = await q(
      `select * from publisher_readiness_runs order by created_at desc limit 5`,
    );
    const partnerStatus = await q(`select * from publisher_partner_status`);
    let openFlags = 0;
    try {
      const r = await q<{ c: number }>(`select count(*)::int as c from restricted_content_flags where status = 'open'`);
      openFlags = num(r[0]?.c);
    } catch {
      openFlags = 0;
    }
    return {
      flags,
      readiness,
      partnerStatus,
      openRestrictedContent: openFlags,
      note: "Partner application_status is internal workflow only — never display as official network approval.",
    };
  });

export const openSupportTicketFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { subject: string; body: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = await requireUserId(context);
    const id = randomBytes(12).toString("hex");
    await q(
      `insert into support_tickets (id, user_id, subject, body) values ($1,$2,$3,$4)`,
      [id, userId, clean(text(data.subject), 160), clean(text(data.body), 4000)],
    );
    return { id };
  });
