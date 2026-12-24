import { a as getSql } from "./db-DQZhupqQ.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/manual-payments.server.ts
/**
* Manual payment methods (Till, Paybill, PayPal, bank, Pochi, Bybit, Cashia, …)
* + hardened proof-of-payment upload validation.
* Sitewide min withdrawal with page exemptions (e.g. SokoHub).
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context?.userId);
	if (!userId) throw new Error("Sign in required");
	return userId;
}
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"editor",
	"support",
	"moderator"
]);
async function requireStaff(userId) {
	const rows = await q(`select role from profiles where user_id = $1 or id = $1 limit 1`, [userId]);
	if (!STAFF.has(text(rows[0]?.role))) throw new Error("Staff only");
}
/** Allowed proof MIME types — images and PDF only */
var ALLOWED_PROOF_MIME = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/jpg",
	"image/png",
	"image/webp",
	"image/gif",
	"application/pdf"
]);
var ALLOWED_PROOF_EXT = /* @__PURE__ */ new Set([
	".jpg",
	".jpeg",
	".png",
	".webp",
	".gif",
	".pdf"
]);
var MAX_PROOF_BYTES = 4194304;
/** Reject SQL / script payloads in free-text fields */
function sanitizeTextField(raw, max = 500) {
	let s = text(raw).slice(0, max);
	s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
	if (/(\b)(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|;\s*--|\/\*|\*\/|xp_|exec\s*\()/i.test(s)) throw new Error("That text looks unsafe and was rejected. Enter only your payment reference or a short note.");
	if (/<script|javascript:|onerror\s*=|onload\s*=/i.test(s)) throw new Error("Scripts are not allowed in payment notes.");
	return s.trim();
}
/** M-Pesa-style codes are typically alphanumeric 8–15 chars */
function looksLikeTxnCode(code) {
	const c = code.replace(/\s/g, "");
	if (c.length < 6 || c.length > 40) return false;
	if (!/^[A-Za-z0-9\-_./]+$/.test(c)) return false;
	if (/select|union|drop|insert|delete|--/i.test(c)) return false;
	return true;
}
/**
* Validate proof URL or data-URL style reference before accept.
* Does not execute file content — only metadata + allow-list checks.
*/
function validateProofUpload(input) {
	const flags = [];
	const url = text(input.proofUrl);
	const mime = text(input.proofMime).toLowerCase();
	const bytes = num(input.proofBytes);
	const name = text(input.fileName).toLowerCase();
	if (bytes > MAX_PROOF_BYTES) throw new Error("Proof file is too large (max 4 MB).");
	if (name) {
		const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
		if (ext && !ALLOWED_PROOF_EXT.has(ext)) throw new Error("Only JPG, PNG, WebP, GIF, or PDF proof files are allowed.");
		if (/\.(exe|bat|cmd|sh|js|mjs|php|phtml|asp|aspx|cgi|jar|dll|so|py|rb|pl|ps1|vbs|wsf|scr|com)$/i.test(name)) throw new Error("Executable or script files are not allowed.");
	}
	if (mime && !ALLOWED_PROOF_MIME.has(mime)) throw new Error("File type not allowed. Upload a clear payment screenshot (image) or PDF receipt.");
	if (url) {
		if (/^\s*javascript:/i.test(url) || /^\s*data:text\/html/i.test(url)) throw new Error("Invalid proof link.");
		if (url.startsWith("data:") && !/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(url) && !/^data:application\/pdf;base64,/i.test(url)) throw new Error("Inline proof must be an image or PDF.");
		if (url.length > 2e6) throw new Error("Proof data is too large.");
	}
	if (!url && !mime) flags.push("no_proof_file");
	if (mime.startsWith("image/")) flags.push("image_proof");
	if (mime === "application/pdf") flags.push("pdf_proof");
	return {
		ok: true,
		flags,
		mime
	};
}
async function getWithdrawalPolicy() {
	try {
		const r = (await q(`select min_withdrawal_cents, min_withdrawal_exempt_pages, manual_payment_mode, manual_payment_only
       from site_settings limit 1`))[0] || {};
		const exempt = text(r.min_withdrawal_exempt_pages || "sokohub,classifieds,market,minishop").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
		return {
			minWithdrawalCents: num(r.min_withdrawal_cents) || 5e4,
			exemptPages: exempt,
			manualPaymentMode: flag(r.manual_payment_mode),
			manualPaymentOnly: flag(r.manual_payment_only)
		};
	} catch {
		return {
			minWithdrawalCents: 5e4,
			exemptPages: [
				"sokohub",
				"classifieds",
				"market",
				"minishop"
			],
			manualPaymentMode: false,
			manualPaymentOnly: false
		};
	}
}
/** Returns required minimum for a page/feature key, or 0 if exempt */
async function minWithdrawalForPage(pageKey) {
	const pol = await getWithdrawalPolicy();
	const key = text(pageKey).toLowerCase();
	if (pol.exemptPages.some((e) => key.includes(e) || e.includes(key))) return 0;
	return pol.minWithdrawalCents;
}
async function withdrawalPolicyFn() {
	return getWithdrawalPolicy();
}
async function listManualPaymentMethodsFn(opts) {
	const data = opts?.data;
	opts?.context;
	const pol = await getWithdrawalPolicy();
	let rows = [];
	try {
		rows = data?.enabledOnly === false ? await q(`select * from manual_payment_methods order by sort_order, label`) : await q(`select * from manual_payment_methods where enabled = true order by sort_order, label`);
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
			sortOrder: num(r.sort_order)
		}))
	};
}
async function submitManualPaymentProofFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	const txn = sanitizeTextField(data.transactionCode, 40);
	if (!looksLikeTxnCode(txn)) throw new Error("Enter a valid transaction / confirmation code (letters and numbers only, as shown on your receipt).");
	const note = data.payerNote ? sanitizeTextField(data.payerNote, 400) : "";
	const check = validateProofUpload({
		proofUrl: data.proofUrl,
		proofMime: data.proofMime,
		proofBytes: data.proofBytes,
		fileName: data.fileName
	});
	if (!data.proofUrl && check.flags.includes("no_proof_file")) {}
	const flags = [...check.flags];
	if (txn.length >= 8) flags.push("txn_code_ok");
	if (data.proofUrl && (check.mime.startsWith("image/") || !check.mime)) flags.push("proof_attached");
	const pid = id();
	await q(`insert into manual_payment_proofs
         (id, user_id, feature_key, ref_id, method_id, method_code, amount_cents,
          transaction_code, proof_url, proof_mime, proof_bytes, payer_note, status, security_flags)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending',$13)`, [
		pid,
		userId,
		sanitizeTextField(data.featureKey, 60),
		sanitizeTextField(data.refId || "", 80),
		text(data.methodId).slice(0, 40),
		sanitizeTextField(data.methodCode || "", 40),
		Math.max(0, num(data.amountCents)),
		txn,
		text(data.proofUrl).slice(0, 2e3),
		text(data.proofMime).slice(0, 80),
		Math.max(0, num(data.proofBytes)),
		note,
		JSON.stringify(flags)
	]);
	return {
		id: pid,
		message: "Proof submitted securely. LedgerlinePress will verify the transaction before unlocking the service.",
		flags
	};
}
async function adminSaveManualPaymentMethodFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireStaff(requireUser(context));
	const mid = text(data.id) || id();
	await q(`insert into manual_payment_methods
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
         sort_order = excluded.sort_order`, [
		mid,
		sanitizeTextField(data.code, 40),
		sanitizeTextField(data.label, 80),
		text(data.logoUrl).slice(0, 400),
		text(data.instructions).slice(0, 1e3),
		text(data.accountLabel).slice(0, 80),
		text(data.accountValue).slice(0, 120),
		text(data.accountLabel2).slice(0, 80),
		text(data.accountValue2).slice(0, 120),
		data.enabled !== false,
		num(data.sortOrder)
	]);
	return {
		ok: true,
		id: mid
	};
}
async function adminSetWithdrawalPolicyFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	await requireStaff(requireUser(context));
	await q(`update site_settings set
         min_withdrawal_cents = coalesce($1, min_withdrawal_cents),
         min_withdrawal_exempt_pages = coalesce($2, min_withdrawal_exempt_pages),
         manual_payment_mode = coalesce($3, manual_payment_mode),
         manual_payment_only = coalesce($4, manual_payment_only)
       where true`, [
		data.minWithdrawalCents ?? null,
		data.exemptPages ?? null,
		data.manualPaymentMode == null ? null : data.manualPaymentMode,
		data.manualPaymentOnly == null ? null : data.manualPaymentOnly
	]);
	return { ok: true };
}
async function adminReviewManualProofFn(opts) {
	const data = opts?.data;
	const context = opts?.context;
	const userId = requireUser(context);
	await requireStaff(userId);
	await q(`update manual_payment_proofs
       set status = $2, admin_note = $3, reviewed_at = now(), reviewed_by = $4
       where id = $1`, [
		text(data.id),
		data.action === "approve" ? "approved" : "rejected",
		sanitizeTextField(data.note || "", 500),
		userId
	]);
	return { ok: true };
}
/** Call from any withdraw path: throws if below site minimum unless page is exempt */
async function assertMinWithdrawal(amountCents, pageKey) {
	const min = await minWithdrawalForPage(pageKey);
	if (min > 0 && amountCents < min) throw new Error(`Minimum withdrawal is ${(min / 100).toFixed(0)} KES for this service (set by LedgerlinePress).`);
}
//#endregion
export { adminReviewManualProofFn, adminSaveManualPaymentMethodFn, adminSetWithdrawalPolicyFn, assertMinWithdrawal, listManualPaymentMethodsFn, submitManualPaymentProofFn, withdrawalPolicyFn };

//# sourceMappingURL=manual-payments.server-Ckk58R2F.js.map