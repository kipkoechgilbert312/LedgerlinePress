/**
 * Manual payment methods (Till, Paybill, PayPal, bank, Pochi, Bybit, Cashia, …)
 * + hardened proof-of-payment upload validation.
 * Sitewide min withdrawal with page exemptions (e.g. SokoHub).
 */
import { randomBytes, createHash } from "node:crypto";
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

const STAFF = new Set(["admin", "super_admin", "editor", "support", "moderator"]);

async function requireStaff(userId: string) {
  const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
  if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}

/** Allowed proof MIME types — images and PDF only */
const ALLOWED_PROOF_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);
const ALLOWED_PROOF_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"]);
const MAX_PROOF_BYTES = 4 * 1024 * 1024; // 4 MB

/** Reject SQL / script payloads in free-text fields */
function sanitizeTextField(raw: string, max = 500): string {
  let s = text(raw).slice(0, max);
  // Strip null bytes and control chars
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  // Neutralize obvious injection patterns (stored as plain text, never executed)
  if (/(\b)(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|;\s*--|\/\*|\*\/|xp_|exec\s*\()/i.test(s)) {
    throw new Error("That text looks unsafe and was rejected. Enter only your payment reference or a short note.");
  }
  if (/<script|javascript:|onerror\s*=|onload\s*=/i.test(s)) {
    throw new Error("Scripts are not allowed in payment notes.");
  }
  return s.trim();
}

/** M-Pesa-style codes are typically alphanumeric 8–15 chars */
function looksLikeTxnCode(code: string): boolean {
  const c = code.replace(/\s/g, "");
  if (c.length < 6 || c.length > 40) return false;
  if (!/^[A-Za-z0-9\-_./]+$/.test(c)) return false;
  // Reject pure SQL fragments
  if (/select|union|drop|insert|delete|--/i.test(c)) return false;
  return true;
}

/**
 * Validate proof URL or data-URL style reference before accept.
 * Does not execute file content — only metadata + allow-list checks.
 */
export function validateProofUpload(input: {
  proofUrl?: string;
  proofMime?: string;
  proofBytes?: number;
  fileName?: string;
}): { ok: boolean; flags: string[]; mime: string } {
  const flags: string[] = [];
  const url = text(input.proofUrl);
  const mime = text(input.proofMime).toLowerCase();
  const bytes = num(input.proofBytes);
  const name = text(input.fileName).toLowerCase();

  if (bytes > MAX_PROOF_BYTES) {
    throw new Error("Proof file is too large (max 4 MB).");
  }
  if (name) {
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
    if (ext && !ALLOWED_PROOF_EXT.has(ext)) {
      throw new Error("Only JPG, PNG, WebP, GIF, or PDF proof files are allowed.");
    }
    if (/\.(exe|bat|cmd|sh|js|mjs|php|phtml|asp|aspx|cgi|jar|dll|so|py|rb|pl|ps1|vbs|wsf|scr|com)$/i.test(name)) {
      throw new Error("Executable or script files are not allowed.");
    }
  }
  if (mime && !ALLOWED_PROOF_MIME.has(mime)) {
    throw new Error("File type not allowed. Upload a clear payment screenshot (image) or PDF receipt.");
  }
  if (url) {
    if (/^\s*javascript:/i.test(url) || /^\s*data:text\/html/i.test(url)) {
      throw new Error("Invalid proof link.");
    }
    // data:image is ok for small inline previews
    if (url.startsWith("data:") && !/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(url) && !/^data:application\/pdf;base64,/i.test(url)) {
      throw new Error("Inline proof must be an image or PDF.");
    }
    if (url.length > 2_000_000) throw new Error("Proof data is too large.");
  }
  if (!url && !mime) flags.push("no_proof_file");
  if (mime.startsWith("image/")) flags.push("image_proof");
  if (mime === "application/pdf") flags.push("pdf_proof");
  return { ok: true, flags, mime };
}

export type WithdrawalPolicy = {
  minWithdrawalCents: number;
  exemptPages: string[];
  manualPaymentMode: boolean;
  manualPaymentOnly: boolean;
};

export async function getWithdrawalPolicy(): Promise<WithdrawalPolicy> {
  try {
    const rows = await q(
      `select min_withdrawal_cents, min_withdrawal_exempt_pages, manual_payment_mode, manual_payment_only
       from site_settings limit 1`,
    );
    const r = rows[0] || {};
    const exempt = text(r.min_withdrawal_exempt_pages || "sokohub,classifieds,market,minishop")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return {
      minWithdrawalCents: num(r.min_withdrawal_cents) || 50000,
      exemptPages: exempt,
      manualPaymentMode: flag(r.manual_payment_mode),
      manualPaymentOnly: flag(r.manual_payment_only),
    };
  } catch {
    return {
      minWithdrawalCents: 50000,
      exemptPages: ["sokohub", "classifieds", "market", "minishop"],
      manualPaymentMode: false,
      manualPaymentOnly: false,
    };
  }
}

/** Returns required minimum for a page/feature key, or 0 if exempt */
export async function minWithdrawalForPage(pageKey: string): Promise<number> {
  const pol = await getWithdrawalPolicy();
  const key = text(pageKey).toLowerCase();
  if (pol.exemptPages.some((e) => key.includes(e) || e.includes(key))) return 0;
  return pol.minWithdrawalCents;
}

export const withdrawalPolicyFn = createServerFn({ method: "GET" }).handler(async () =>
  getWithdrawalPolicy(),
);

export const listManualPaymentMethodsFn = createServerFn({ method: "GET" })
  .validator((d: { enabledOnly?: boolean }) => d)
  .handler(async ({ data }) => {
    const pol = await getWithdrawalPolicy();
    let rows: Record<string, any>[] = [];
    try {
      rows = data?.enabledOnly === false
        ? await q(`select * from manual_payment_methods order by sort_order, label`)
        : await q(
            `select * from manual_payment_methods where enabled = true order by sort_order, label`,
          );
    } catch {
      rows = [];
    }
    return {
      policy: pol,
      methods: rows.map((r) => ({
        id: text(r.id),
        code: text(r.code),
        label: text(r.label),
        logoUrl: text(r.logo_url),
        instructions: text(r.instructions),
        accountLabel: text(r.account_label),
        accountValue: text(r.account_value),
        accountLabel2: text(r.account_label_2),
        accountValue2: text(r.account_value_2),
        enabled: flag(r.enabled),
        sortOrder: num(r.sort_order),
      })),
    };
  });

export const submitManualPaymentProofFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      featureKey: string;
      refId?: string;
      methodId?: string;
      methodCode?: string;
      amountCents: number;
      transactionCode: string;
      proofUrl?: string;
      proofMime?: string;
      proofBytes?: number;
      fileName?: string;
      payerNote?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    const txn = sanitizeTextField(data.transactionCode, 40);
    if (!looksLikeTxnCode(txn)) {
      throw new Error(
        "Enter a valid transaction / confirmation code (letters and numbers only, as shown on your receipt).",
      );
    }
    const note = data.payerNote ? sanitizeTextField(data.payerNote, 400) : "";
    const check = validateProofUpload({
      proofUrl: data.proofUrl,
      proofMime: data.proofMime,
      proofBytes: data.proofBytes,
      fileName: data.fileName,
    });
    if (!data.proofUrl && check.flags.includes("no_proof_file")) {
      // Allow code-only when admin enables manual mode without mandatory screenshot
      // Still require txn code (already validated)
    }
    // Heuristic: encourage image proofs that look like screenshots (not required to pass)
    const flags = [...check.flags];
    if (txn.length >= 8) flags.push("txn_code_ok");
    if (data.proofUrl && (check.mime.startsWith("image/") || !check.mime)) flags.push("proof_attached");

    const pid = id();
    await q(
      `insert into manual_payment_proofs
         (id, user_id, feature_key, ref_id, method_id, method_code, amount_cents,
          transaction_code, proof_url, proof_mime, proof_bytes, payer_note, status, security_flags)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending',$13)`,
      [
        pid,
        userId,
        sanitizeTextField(data.featureKey, 60),
        sanitizeTextField(data.refId || "", 80),
        text(data.methodId).slice(0, 40),
        sanitizeTextField(data.methodCode || "", 40),
        Math.max(0, num(data.amountCents)),
        txn,
        text(data.proofUrl).slice(0, 2000),
        text(data.proofMime).slice(0, 80),
        Math.max(0, num(data.proofBytes)),
        note,
        JSON.stringify(flags),
      ],
    );
    return {
      id: pid,
      message:
        "Proof submitted securely. LedgerlinePress will verify the transaction before unlocking the service.",
      flags,
    };
  });

export const adminSaveManualPaymentMethodFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      code: string;
      label: string;
      logoUrl?: string;
      instructions?: string;
      accountLabel?: string;
      accountValue?: string;
      accountLabel2?: string;
      accountValue2?: string;
      enabled?: boolean;
      sortOrder?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    const mid = text(data.id) || id();
    await q(
      `insert into manual_payment_methods
         (id, code, label, logo_url, instructions, account_label, account_value, account_label_2, account_value_2, enabled, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (code) do update set
         label = excluded.label,
         logo_url = excluded.logo_url,
         instructions = excluded.instructions,
         account_label = excluded.account_label,
         account_value = excluded.account_value,
         account_label_2 = excluded.account_label_2,
         account_value_2 = excluded.account_value_2,
         enabled = excluded.enabled,
         sort_order = excluded.sort_order`,
      [
        mid,
        sanitizeTextField(data.code, 40),
        sanitizeTextField(data.label, 80),
        text(data.logoUrl).slice(0, 400),
        text(data.instructions).slice(0, 1000),
        text(data.accountLabel).slice(0, 80),
        text(data.accountValue).slice(0, 120),
        text(data.accountLabel2).slice(0, 80),
        text(data.accountValue2).slice(0, 120),
        data.enabled !== false,
        num(data.sortOrder),
      ],
    );
    return { ok: true, id: mid };
  });

export const adminSetWithdrawalPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: Partial<{
      minWithdrawalCents: number;
      exemptPages: string;
      manualPaymentMode: boolean;
      manualPaymentOnly: boolean;
    }>) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    await q(
      `update site_settings set
         min_withdrawal_cents = coalesce($1, min_withdrawal_cents),
         min_withdrawal_exempt_pages = coalesce($2, min_withdrawal_exempt_pages),
         manual_payment_mode = coalesce($3, manual_payment_mode),
         manual_payment_only = coalesce($4, manual_payment_only)
       where true`,
      [
        data.minWithdrawalCents ?? null,
        data.exemptPages ?? null,
        data.manualPaymentMode == null ? null : data.manualPaymentMode,
        data.manualPaymentOnly == null ? null : data.manualPaymentOnly,
      ],
    );
    return { ok: true };
  });

export const adminReviewManualProofFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; action: "approve" | "reject"; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = requireUser(context);
    await requireStaff(userId);
    await q(
      `update manual_payment_proofs
       set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4
       where id = $1`,
      [
        text(data.id),
        data.action === "approve" ? "approved" : "rejected",
        sanitizeTextField(data.note || "", 500),
        userId,
      ],
    );
    return { ok: true };
  });

/** Call from any withdraw path: throws if below site minimum unless page is exempt */
export async function assertMinWithdrawal(amountCents: number, pageKey: string) {
  const min = await minWithdrawalForPage(pageKey);
  if (min > 0 && amountCents < min) {
    throw new Error(
      `Minimum withdrawal is ${(min / 100).toFixed(0)} KES for this service (set by LedgerlinePress).`,
    );
  }
}
