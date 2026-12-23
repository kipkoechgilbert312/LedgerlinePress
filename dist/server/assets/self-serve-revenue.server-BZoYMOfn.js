import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DEaj04s0.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { createHash } from "node:crypto";
//#region src/lib/news/self-serve-revenue.server.ts
/**
* Self-serve revenue catalog (43 products).
* Auto-fulfill after verified payment, paginated placements (scale to millions),
* buyer portal + email receipts/performance, OTP for payout changes,
* Bybit UID verify, AdSense-safe display policy.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
var listSelfServeProductsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("c09b14ec615a800bbd2f8767da090a7cecc103345640daebd6baaa218a3d0bc3"));
var adminSaveSelfServeProductFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e58421d6f2cd1e3bd3871b636855726d59526e516af8f0ea0ceeda9e6dc9c827"));
var getMonetizationDisplayPolicyFn = createServerFn({ method: "GET" }).handler(createSsrRpc("de7420104373fcd138f8648f1b2082d9561885bb051643060e51654d9b3511bd"));
var adminSaveMonetizationDisplayPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3ccd00d490c783dca8994aa913500fdb84df6c034f744711c8016703df3d5c7e"));
var startSelfServeOrderFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("0d5c225aa46e7df8b5d855322078dec3e38794f1d2ba58ad224761ec9d2895d7"));
var fulfillSelfServeOrderFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c9091f0d8b48a976a0ac7f39c9c56a97802893e5adf1d54c5f4426301293b93b"));
var listActivePlacementsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("70c642487a6366ded7e991e370abb19f2a3c3bdab785f3555fea7836b1f79ac2"));
var recordPlacementEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ab335a1226517a28cdbfb06cf69b09840f7dcf7ff32e0756c9533482f344ea7e"));
var requestBuyerPortalFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("4b5767fcda339f18223bdcc3e5a6de085ce326ea3ab5c6fe85113db7037fe59d"));
var buyerListOrdersFn = async ({ data }) => {
	const email = data.email.trim().toLowerCase();
	if (data.code) {
		const portal = await q1(`select * from buyer_portals where email = $1`, [email]);
		const hash = createHash("sha256").update(data.code).digest("hex");
		if (!portal || portal.temp_password_hash !== hash) throw new Error("Invalid portal code");
	}
	const limit = Math.min(50, data.limit || 20);
	const offset = data.cursor || 0;
	const rows = await q(`select id, product_key, amount_cents, status, starts_at, ends_at, performance_json, created_at, target_ref
       from self_serve_orders where buyer_email = $1
       order by created_at desc limit $2 offset $3`, [
		email,
		limit,
		offset
	]);
	return {
		items: rows,
		nextCursor: rows.length === limit ? offset + limit : null
	};
};
var buyerOptInEarnFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2e00b1ff4e351b08b4661d92531417f0b8f357c64444399b88e9cdb47d4fef2c"));
var buyerSetNotifyFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("db47c8609e7895a24be83cfe576c547c73cb6009a2ae3d5106e594935c4bb66d"));
/** Daily performance digest for active orders (call from cron or admin). */
var sendPerformanceDigestsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("49f779959f294ea5c3dd6ddd5169af059b7c42e08b74e1c60acbbaebf944a0f4"));
var requestSecurityOtpFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b8c18f3cbbbc8f1f6cf17354dec5473748e494500e3d558ddc703bc9c1e9aa4b"));
var verifySecurityOtpFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("14bc9a6e629972fad3e92176f0dcd80e9f48a07082514810f9b132db96024c8b"));
var linkBybitUidFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("323035a449b752747a042e85af85e1cd0db293d2e60bf67b46b2240b3857c155"));
var fulfillSelfServeByFeatureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c4bc4a52e586c2dde6712693af358a2a789d079df019c8c1b74806ccc3867596"));
//#endregion
export { adminSaveMonetizationDisplayPolicyFn, adminSaveSelfServeProductFn, buyerListOrdersFn, buyerOptInEarnFn, buyerSetNotifyFn, fulfillSelfServeByFeatureFn, fulfillSelfServeOrderFn, getMonetizationDisplayPolicyFn, linkBybitUidFn, listActivePlacementsFn, listSelfServeProductsFn, recordPlacementEventFn, requestBuyerPortalFn, requestSecurityOtpFn, sendPerformanceDigestsFn, startSelfServeOrderFn, verifySecurityOtpFn };

//# sourceMappingURL=self-serve-revenue.server-BZoYMOfn.js.map