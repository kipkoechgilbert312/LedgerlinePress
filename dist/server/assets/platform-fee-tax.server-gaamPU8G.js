import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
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
	creditCreatorNet: () => creditCreatorNet,
	creditWalletWithFee: () => creditWalletWithFee,
	getFeeTaxPolicy: () => getFeeTaxPolicy,
	recordPlatformTake: () => recordPlatformTake,
	splitEarningsAmount: () => splitEarningsAmount,
	splitGiftAmount: () => splitGiftAmount,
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
async function splitGiftAmount(grossCents) {
	const p = await getFeeTaxPolicy();
	return splitGross(grossCents, p.giftFeeBps, p.taxOnGiftsBps, p.platformFeeEnabled, p.taxOnGiftsEnabled);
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
		const { recordFloatMovement } = await import("./float-BmzmgkQ8.js").then((n) => n.s);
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
/**
* Apply fee+tax and insert net earnings for a creator.
* Returns net credited amount.
*/
async function creditCreatorNet(input) {
	const split = (input.mode || (input.sourceType === "gift" ? "gift" : "earnings")) === "gift" ? await splitGiftAmount(input.grossCents) : await splitEarningsAmount(input.grossCents);
	if (split.netCents > 0) {
		await q(`insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
       values ($1,$2,null,$3,$4,$5,$6,'available',now())
       on conflict (ref_key) do nothing`, [
			id(),
			input.userId,
			input.kind.slice(0, 40),
			split.netCents,
			input.refKey.slice(0, 120),
			`${input.note} (net after fee/tax)`.slice(0, 200)
		]).catch(() => null);
		try {
			await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [input.userId]);
			await q(`update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`, [input.userId, split.netCents]);
		} catch {}
	}
	await recordPlatformTake({
		sourceType: input.sourceType,
		sourceId: input.sourceId || input.refKey,
		userId: input.userId,
		split,
		note: input.note
	});
	return split;
}
/**
* SITE-WIDE helper: credit user wallet after platform fee (for deposits / tips / any cash credit).
* Use this instead of raw available_cents += gross anywhere money is credited to users.
*/
async function creditWalletWithFee(input) {
	const gross = Math.max(0, Math.round(input.grossCents));
	if (gross <= 0) return {
		grossCents: 0,
		feeCents: 0,
		taxCents: 0,
		netCents: 0,
		feeBps: 0,
		taxBps: 0
	};
	let split;
	if (input.mode === "deposit") try {
		const rows = await q(`select coalesce(deposit_fee_enabled, false) as on,
                coalesce(deposit_fee_bps, 0) as bps,
                coalesce(platform_fee_enabled, true) as fee_on
         from site_settings where id = 1`);
		const depOn = flag(rows[0]?.on);
		split = splitGross(gross, clampBps(num(rows[0]?.bps)), 0, depOn, false);
	} catch {
		split = splitGross(gross, 0, 0, false, false);
	}
	else if (input.mode === "gift") split = await splitGiftAmount(gross);
	else split = await splitEarningsAmount(gross);
	if (split.netCents > 0) try {
		await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [input.userId]);
		await q(`update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`, [input.userId, split.netCents]);
	} catch {}
	await recordPlatformTake({
		sourceType: input.sourceType || input.mode || "earnings",
		sourceId: input.sourceId || "",
		userId: input.userId,
		split,
		note: input.note
	});
	return split;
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
export { adminSavePlatformDestinationFn as a, adminWithdrawPlatformRevenueFn as c, getFeeTaxPolicy as d, platform_fee_tax_server_exports as f, splitGiftAmount as h, adminPlatformRevenueSummaryFn as i, creditCreatorNet as l, splitEarningsAmount as m, adminListPlatformDestinationsFn as n, adminSetFeeTaxPolicyFn as o, recordPlatformTake as p, adminListPlatformWithdrawalsFn as r, adminSetPlatformDepositSettingsFn as s, adminGetFeeTaxPolicyFn as t, creditWalletWithFee as u };

//# sourceMappingURL=platform-fee-tax.server-gaamPU8G.js.map