import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/classifieds-complete.server.ts
/**
* Classifieds: search, packages, featured, save/report, seller dashboard,
* review flow, payment history. Self-serve when verified + paid/subscribed.
* Earnings deductions controlled by LedgerlinePress.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
/** Apply LedgerlinePress deduction rules → net credit */
async function applyEarningsDeduction(input) {
	let rule = await q1(`select * from earnings_deduction_rules where source_key = $1 and enabled = true`, [input.sourceKey]);
	if (!rule) rule = await q1(`select * from earnings_deduction_rules where source_key = 'all' and enabled = true`);
	const feeBps = Number(rule?.fee_bps || 0);
	const taxBps = Number(rule?.tax_bps || 0);
	const minFee = Number(rule?.min_fee_cents || 0);
	let fee = Math.floor(input.grossCents * feeBps / 1e4);
	if (fee < minFee && input.grossCents > 0) fee = Math.min(minFee, input.grossCents);
	const tax = Math.floor(input.grossCents * taxBps / 1e4);
	const net = Math.max(0, input.grossCents - fee - tax);
	await q(`insert into earnings_deduction_log (id, user_id, source_key, gross_cents, fee_cents, tax_cents, net_cents, ref_key)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`, [
		crypto.randomUUID(),
		input.userId,
		input.sourceKey,
		input.grossCents,
		fee,
		tax,
		net,
		input.refKey || ""
	]).catch(() => null);
	if (net > 0) {
		await q(`insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
       values ($1,$2,$3,$4,$5,'available',$6) on conflict do nothing`, [
			crypto.randomUUID(),
			input.userId,
			net,
			input.sourceKey,
			input.refKey || crypto.randomUUID(),
			`Net after LedgerlinePress fees (${feeBps / 100}% fee)`
		]).catch(() => null);
		try {
			const { creditWallet } = await import("./platform-payments.server-C_GR_YFU.js");
			await creditWallet({
				userId: input.userId,
				amountCents: net,
				refType: input.sourceKey,
				refId: input.refKey || "",
				note: "Earnings credited to wallet via LedgerlinePress"
			});
		} catch {}
	}
	return {
		netCents: net,
		feeCents: fee,
		taxCents: tax
	};
}
var listDeductionRulesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c0c5a534c4b78cdd58e988bc2700bdac5f8b58b0d36a17a6e15006db0ea0cdfb"));
var saveDeductionRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("88bc3f25b7f09d7062054a8e9af1ac75ec51d2da1df6c0c75519561f67a7f280"));
var classifiedHomeFn = createServerFn({ method: "GET" }).handler(createSsrRpc("23f383936d8e739640d5fbd64f67966dc1e5bcf252a0556a4bfa167a5e094c0b"));
var searchClassifiedsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("7dd322ac83cfcda03324d36845c766b96c3800afa0af4d984a7ec463291c08be"));
var locationTypeaheadFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("22e513a32da35638bfc2e4f2584636bee37d638424a01510d010a5e97a7053fe"));
var getClassifiedListingFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("b444c677abe85ae77d40317c6ca09ddbeca3c5405b2525912d15801ea2693c4c"));
function parseList(s) {
	return String(s || "").split(/[,;\n]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
}
/** Text + image URL/filename heuristics against LedgerlinePress policy */
async function moderateClassifiedContent(input) {
	const settings = await q1(`select * from classified_settings where id = 1`);
	const banned = parseList(settings?.banned_terms || "");
	const imgHints = parseList(settings?.banned_image_hints || "");
	const text = `${input.title || ""}\n${input.body || ""}`.toLowerCase();
	const flags = [];
	const reasons = [];
	for (const term of banned) if (term && text.includes(term)) {
		flags.push(`banned_term:${term}`);
		reasons.push(`Disallowed term detected: "${term}"`);
	}
	let images = [];
	try {
		images = JSON.parse(input.imagesJson || "[]");
		if (!Array.isArray(images)) images = [];
	} catch {
		images = [];
	}
	for (const url of images) {
		const u = String(url).toLowerCase();
		for (const hint of imgHints) if (hint && u.includes(hint)) {
			flags.push(`image_hint:${hint}`);
			reasons.push(`Image URL/filename suggests disallowed content (${hint})`);
		}
		if (u.startsWith("data:image") && u.length > 5e5) {
			flags.push("image_oversized_data_url");
			reasons.push("Embedded image is unusually large — review required");
		}
	}
	for (const re of [
		/\b(child\s*porn|csam)\b/i,
		/\b(sell|buy)\s+(a\s+)?kid\b/i,
		/\bhitman\b/i
	]) if (re.test(text)) {
		flags.push("hard_block");
		reasons.push("Content violates non-negotiable LedgerlinePress safety rules");
	}
	const blocked = flags.some((f) => f.startsWith("hard_block") || f.startsWith("banned_term:")) && settings?.block_on_policy_fail !== false;
	return {
		ok: !blocked,
		blocked,
		flags,
		reasons
	};
}
var getClassifiedTermsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("26e2211ff17360d17fd877a33270ab9b7ebc1ad2abaaec4ca9c47d7d041d0127"));
var adminSaveClassifiedPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a277ead3de89fe0a7c1a2e8babe4e4fd3f9a59df62334d3bde5c29c9693f6fa8"));
var createOrUpdateClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("709996c15be5982c8ee044de93374aef2144ff39352c5a194a808eac889bb021"));
var toggleSaveClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("51999c6ff0d0a6184028b20a34551bb32421e12894e870225e5eed9244e507f3"));
var reportClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5395d92c267b36bcec35c231c9351c3a1778d0232a196825d468c262ca8cb8d0"));
var classifiedSellerDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8e20fd13a3cf80597fa46bfadee49f33c6c9f2f97a9e1b919c9bbf35974dbb70"));
var adminReviewClassifiedFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("68aeb23a6ea9f13c3220bc46b9f98f919eafcd1f51297aa567c9244e616bc562"));
var listClassifiedPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("dc29e9b94207995a41573350a223757b4c4e902e66e2eb1112300edd8b170970"));
var startClassifiedPackageOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("78f127be3856a97c4093195bb13c2ffacdd04454e589f0b81d7b1d2eaad084da"));
var fulfillClassifiedPackageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("45fb4413fd362eb376651e92f2ccca9c8aac736a246b7ded093eddf165e1cc89"));
var startFeaturedListingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4427d36af4e4b8f2653227fbe95523fa75ff1c4a31c2c87c3ff3331f6fb2f391"));
var fulfillFeaturedListingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e60936bc377cf233b48cc0954ee614703cf4949739a39e256fbc9af9540171ce"));
var adminClassifiedSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("52dfefcce741c22401f559b64a204e09e68eb073c389ecef544a0681a237d422"));
//#endregion
export { adminClassifiedSettingsFn, adminReviewClassifiedFn, adminSaveClassifiedPolicyFn, applyEarningsDeduction, classifiedHomeFn, classifiedSellerDashboardFn, createOrUpdateClassifiedFn, fulfillClassifiedPackageFn, fulfillFeaturedListingFn, getClassifiedListingFn, getClassifiedTermsFn, listClassifiedPackagesFn, listDeductionRulesFn, locationTypeaheadFn, moderateClassifiedContent, reportClassifiedFn, saveDeductionRuleFn, searchClassifiedsFn, startClassifiedPackageOrderFn, startFeaturedListingFn, toggleSaveClassifiedFn };

//# sourceMappingURL=classifieds-complete.server-D4qcZSPG.js.map