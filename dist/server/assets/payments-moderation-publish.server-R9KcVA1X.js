import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/payments-moderation-publish.server.ts
/**
* Payment/deposit/withdraw gates (global + per user),
* UGC verification queue, moderation rules,
* admin publish-as LedgerlinePress or selected user.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
var getPaymentGatesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("4a445d5375b76b9d97d8fe5fee044e0ebe388facff2186d72213e96525a79b07"));
var adminSetGlobalPaymentGatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d4cad5e35c4c4b89b326a5ee89c225b7561ce0d49509aa781dbeb865c17a6f6c"));
var adminSetUserPaymentGatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cd61096f61b15f5cca7c8bcf6075282647789c010eea9bdff309b19fef8792f9"));
async function assertPaymentAllowed(kind, userId) {
	const g = await getPaymentGatesFn({ data: { userId } });
	if (kind === "payment" && !g.paymentsEnabled) throw new Error("Payments are currently disabled.");
	if (kind === "deposit" && !g.depositsEnabled) throw new Error("Deposits are currently disabled for this account or site-wide.");
	if (kind === "withdraw" && !g.withdrawalsEnabled) throw new Error("Withdrawals are currently disabled for this account or site-wide.");
}
var resolvePublishAttributionFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("ea93810feb142e43a482646164e653f25744cfd31d53d4138daae9447c9fcac2"));
var adminSetDefaultPublishAsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7d85973189b5d39e7d2edf2be1f4ea76cd95c61aa8cde16e7b2a729de7fe4ed1"));
var listModerationRulesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("2cc6ea755722814a58cffcc2a3cdb8f47deb5c70c65dd2c2009938fb018bf85e"));
var adminSaveModerationRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f1f8ffe0624b1bb00dd837881297e35bfa4b88d864375ad55e938b250b565dd8"));
var adminSetUgcVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d4d3bf4bd4ae3abce0974653f6f03d5feddd679655e54a6f7d9c5bf403ed05a3"));
var adminAddBlockedTermFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d93674186acfd824cc0b7513debc8795d436dffc070c243d67390ec224424e02"));
/** Scan text against rules/terms; returns flags and whether content must be held */
async function scanContentForModeration(text) {
	const flags = [];
	let block = false;
	let review = false;
	const lower = text.toLowerCase();
	try {
		const terms = await q(`select term, severity from content_blocked_terms where enabled = true`);
		for (const t of terms) if (t.term && lower.includes(String(t.term).toLowerCase())) {
			flags.push(`term:${t.term}`);
			if (t.severity === "block") block = true;
			else review = true;
		}
		const rules = await q(`select rule_key, severity from content_moderation_rules where enabled = true`);
		for (const r of rules) {
			if (r.rule_key === "full_nudity" && /fully nude|full nude|explicit nude/i.test(text)) {
				flags.push(r.rule_key);
				if (r.severity === "block") block = true;
				else review = true;
			}
			if (r.rule_key === "spam" && /\b(crypto giveaway|double your money|whatsapp me now)\b/i.test(text)) {
				flags.push(r.rule_key);
				if (r.severity === "block") block = true;
				else review = true;
			}
		}
	} catch {}
	return {
		flags,
		block,
		review
	};
}
/**
* Submit UGC into verification queue when enabled.
* Returns { status: 'live' | 'pending' | 'rejected' }
*/
var submitForVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2d9ceca39f3782c550b309f5e75ebc0b07139ec8949453e50e4bb6dcd693f0e8"));
var adminListVerificationQueueFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("963ba25f774932bf400215c392abaf91449e1f21de45b8bf2c38984bb979f695"));
var adminResolveVerificationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("839fea22f41c0d316d8942eaaacac502385e32ade79f220005db2e99879e6fc2"));
//#endregion
export { adminAddBlockedTermFn, adminListVerificationQueueFn, adminResolveVerificationFn, adminSaveModerationRuleFn, adminSetDefaultPublishAsFn, adminSetGlobalPaymentGatesFn, adminSetUgcVerificationFn, adminSetUserPaymentGatesFn, assertPaymentAllowed, getPaymentGatesFn, listModerationRulesFn, resolvePublishAttributionFn, scanContentForModeration, submitForVerificationFn };

//# sourceMappingURL=payments-moderation-publish.server-R9KcVA1X.js.map