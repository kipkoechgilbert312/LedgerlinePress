import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-_h8THGMW.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/platform-fee-tax.server.ts
/**
* Platform fee + tax on gifts and earnings.
* LedgerlinePress sets basis points (bps: 1000 = 10%). Can disable either.
*/
var platform_fee_tax_server_exports = /* @__PURE__ */ __exportAll({
	adminGetFeeTaxPolicyFn: () => adminGetFeeTaxPolicyFn,
	adminListPlatformDestinationsFn: () => adminListPlatformDestinationsFn,
	adminListPlatformWithdrawalsFn: () => adminListPlatformWithdrawalsFn,
	adminPlatformRevenueSummaryFn: () => adminPlatformRevenueSummaryFn,
	adminSavePlatformDestinationFn: () => adminSavePlatformDestinationFn,
	adminSetFeeTaxPolicyFn: () => adminSetFeeTaxPolicyFn,
	adminSetPlatformDepositSettingsFn: () => adminSetPlatformDepositSettingsFn,
	adminWithdrawPlatformRevenueFn: () => adminWithdrawPlatformRevenueFn,
	getFeeTaxPolicy: () => getFeeTaxPolicy,
	recordPlatformTake: () => recordPlatformTake,
	splitEarningsAmount: () => splitEarningsAmount,
	splitGross: () => splitGross
});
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
function clampBps(n) {
	return Math.min(9e3, Math.max(0, Math.round(n)));
}
async function getFeeTaxPolicy() {
	try {
		const r = (await q(`select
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
       from site_settings where id = 1`))[0] || {};
		return {
			platformFeeEnabled: r.platform_fee_enabled == null ? true : flag(r.platform_fee_enabled),
			giftFeeBps: clampBps(num(r.platform_fee_gift_bps) || 1e3),
			earningsFeeBps: clampBps(num(r.platform_fee_earnings_bps) || 1e3),
			feeLabel: text(r.platform_fee_label) || "Platform fee",
			taxEnabled: flag(r.earnings_tax_enabled),
			taxBps: clampBps(num(r.earnings_tax_rate_bps) || 500),
			taxLabel: text(r.earnings_tax_label) || "Tax",
			taxOnGiftsEnabled: flag(r.tax_on_gifts_enabled),
			taxOnGiftsBps: clampBps(num(r.tax_on_gifts_bps) || 500),
			depositFeeEnabled: flag(r.deposit_fee_enabled),
			depositFeeBps: clampBps(num(r.deposit_fee_bps) || 0)
		};
	} catch {
		return {
			platformFeeEnabled: true,
			giftFeeBps: 1e3,
			earningsFeeBps: 1e3,
			feeLabel: "Platform fee",
			taxEnabled: false,
			taxBps: 500,
			taxLabel: "Tax",
			taxOnGiftsEnabled: false,
			taxOnGiftsBps: 500,
			depositFeeEnabled: false,
			depositFeeBps: 0
		};
	}
}
/** Split gross amount into fee, tax, net (fee first, then tax on remainder — common marketplace pattern) */
function splitGross(grossCents, feeBps, taxBps, feeEnabled, taxEnabled) {
	const gross = Math.max(0, Math.round(grossCents));
	const feeCents = feeEnabled && feeBps > 0 ? Math.floor(gross * feeBps / 1e4) : 0;
	const afterFee = gross - feeCents;
	const taxCents = taxEnabled && taxBps > 0 ? Math.floor(afterFee * taxBps / 1e4) : 0;
	return {
		grossCents: gross,
		feeCents,
		taxCents,
		netCents: Math.max(0, afterFee - taxCents),
		feeBps: feeEnabled ? feeBps : 0,
		taxBps: taxEnabled ? taxBps : 0
	};
}
async function splitEarningsAmount(grossCents) {
	const p = await getFeeTaxPolicy();
	return splitGross(grossCents, p.earningsFeeBps, p.taxBps, p.platformFeeEnabled, p.taxEnabled);
}
/** Persist platform revenue row + auto-deposit fee+tax into admin float account */
async function recordPlatformTake(input) {
	const take = input.split.feeCents + input.split.taxCents;
	if (take <= 0 && input.split.feeCents <= 0 && input.split.taxCents <= 0) return;
	const ledgerId = id();
	try {
		await q(`insert into platform_revenue_ledger
         (id, source_type, source_id, user_id, gross_cents, fee_cents, tax_cents, net_cents, fee_bps, tax_bps, note)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [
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
			text(input.note).slice(0, 200)
		]);
	} catch {}
	if (take > 0) try {
		const settings = await q(`select coalesce(platform_auto_deposit_enabled, true) as auto_dep,
                coalesce(platform_revenue_account_id, 'float-platform-revenue') as acct
         from site_settings where id = 1`);
		if (!(settings[0]?.auto_dep == null ? true : flag(settings[0].auto_dep))) return;
		const accountId = text(settings[0]?.acct) || "float-platform-revenue";
		await q(`insert into float_accounts (id, kind, label, identifier, currency, balance_cents, low_threshold_cents, sort_order, active)
         values ($1, 'platform_revenue', 'Platform revenue (fees & tax)', 'system', 'KES', 0, 0, 0, true)
         on conflict (id) do nothing`, [accountId]).catch(() => null);
		const { recordFloatMovement } = await import("./float-2Nt6EWcd.js").then((n) => n.s);
		await recordFloatMovement({
			accountId,
			kind: "fee",
			amountCents: take,
			note: `Platform fee/tax from ${input.sourceType}: ${text(input.note)}`.slice(0, 500),
			ref: ledgerId.slice(0, 120),
			actorId: "system"
		});
	} catch {}
}
var adminGetFeeTaxPolicyFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9aae5624959b16032b6e8f358cdd9ba0212c92a42e40dfb600195d4028d20343"));
var adminSetFeeTaxPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e85d5f82825fd0fcd3221a5b0f10486f3312ae75d4e3be98da734d55ecafbe9d"));
var adminPlatformRevenueSummaryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d20e2cd299962a06a966ad8bef2f8d1f264cd2cf4ff8de99412d6bd3c38e5efc"));
var adminListPlatformDestinationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("33aaec5176371829e3fc6fab75ea06619037dcf5e9ebcae57fd58edb26569929"));
var adminSavePlatformDestinationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4d93285a3f6b1096b7d33f4dde4ba02dda6cb747570fa3cb03eda311b459ec0a"));
var adminSetPlatformDepositSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3c036cebe0075b3c684d3565170920aae8b354bcc6ba37b9608be92b149ef51c"));
/** Admin withdraws platform revenue anytime to a configured destination */
var adminWithdrawPlatformRevenueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("132eceb47d80193d1acd5967df6d3e19d9882664d58a98a5e7d07bc24a195b44"));
var adminListPlatformWithdrawalsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b5508497e54c2a8e570f64f183a962216aad55ac567f2456fc72462701bc8d0d"));
//#endregion
export { adminSavePlatformDestinationFn as a, adminWithdrawPlatformRevenueFn as c, recordPlatformTake as d, splitEarningsAmount as f, adminPlatformRevenueSummaryFn as i, getFeeTaxPolicy as l, adminListPlatformDestinationsFn as n, adminSetFeeTaxPolicyFn as o, adminListPlatformWithdrawalsFn as r, adminSetPlatformDepositSettingsFn as s, adminGetFeeTaxPolicyFn as t, platform_fee_tax_server_exports as u };

//# sourceMappingURL=platform-fee-tax.server-KdwKmqE8.js.map