import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DEaj04s0.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { createHash } from "node:crypto";
//#region src/lib/news/platform-scale.server.ts
/**
* Scale / discovery / network-effect platform features:
* - Public API key management & gated catalogue access
* - User collections / wishlists
* - Service comparison
* - Price & availability alerts
* - Affiliate partner network
* - Feature flags
* - Listing quality scoring
* - Search gap intelligence
* - Event outbox helpers
*/
var platform_scale_server_exports = /* @__PURE__ */ __exportAll({
	authenticateApiKey: () => authenticateApiKey,
	compareServicesFn: () => compareServicesFn,
	trackPartnerClickFn: () => trackPartnerClickFn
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
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function hashKey(raw) {
	return createHash("sha256").update(raw).digest("hex");
}
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e2fc8a3bd2477a361cca154924927f425cc9fdeac5b498c97b16a4a2fb01d308"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5d74339b1a174bbd601222490914c3748ccf21d4853ecd6272c030e5053437c7"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b353093d80bf384f1afdae146d874cafd78780c264e7d1aad30929d10287be56"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("976d5097caf7dcaef3213592dc8a3a95a3874ed7addd03b972f0a580f608debb"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("101dbdb29fd39ca4b53b1fb0cbb7780c31527b80221c81fbc30de1a8e6a63ce8"));
/** Validate API key from Authorization: Bearer ll_… header. Returns key row or null. */
async function authenticateApiKey(authHeader) {
	if (!authHeader) return null;
	const m = /^Bearer\s+(ll_[A-Za-z0-9_-]+)$/i.exec(authHeader.trim());
	if (!m) return null;
	const raw = m[1];
	const r = (await q(`select id, user_id, scopes, quota_per_minute, enabled, revoked_at from api_keys where key_hash = $1 limit 1`, [hashKey(raw)]))[0];
	if (!r || !flag(r.enabled) || r.revoked_at) return null;
	let scopes = [];
	try {
		scopes = JSON.parse(text(r.scopes) || "[]");
	} catch {
		scopes = [];
	}
	try {
		await q(`update api_keys set last_used_at = now(), request_count = request_count + 1 where id = $1`, [r.id]);
	} catch {}
	return {
		id: text(r.id),
		userId: text(r.user_id),
		scopes: Array.isArray(scopes) ? scopes.map(String) : [],
		quotaPerMinute: num(r.quota_per_minute) || 60
	};
}
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b4b9842bab1802f1b0cdfc9c2971634df11aaa99cbd0a8372b9b6c0512fb344d"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("327b69839c1e0d85082efa2d928889eb2b87d8ac29fe0633c24cfe121cc9f7bc"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("aeaddd2477d6d58e698cfd56512950261715263062bc21def067270f3ea05afb"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("6d943f094e127dfb3ac46f2d417c2eb7eda17d3b296dfae9691fc30f1b45323b"));
var compareServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("bd0af536567f1f552738067bd468e39433bc5041802ada7f1bcb5ba4c663df72"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("50ed748ada5ee83dfae999d309c33214f9aa1f35d125c3f5a29573d633f95851"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("076ae6cd7a00dba72b344fa45507936e344b81bb116126b33c96598574d3ca1a"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6ebee323a4a05cdbec9f9690d4bee85a939c2f387ddb8ab5bfebc0fb564a6e1b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a4b3a29e42aa609ef465723d8fb0db3cbd8d2b4d377a0b4591c48c122e800d25"));
var trackPartnerClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("69c2388a65579a7773db790fe9948f8f3035d423bd91a255199f62184b3159e4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5b87b952e765b3c45a783336ddb6531f650221b0a71c7382742930dc68afbeee"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("53ef215fc99979d77a6717b3bd4f5ebc1e4f21ecaab5d70a2e67bbd0bbf4094e"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("5bafca2664487bcd920b9b52bae231c1506bc7c11de026c07f08703d3217e316"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("82af1189ac569d51906c55d73ef2305afc7ede536a4be6e42536b235a3b987b1"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b5c13ab2bf9789dd1373fbcf24333a6ae7a3c73b68dc3ef30cfa460d8bc6a507"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3979003295ce57884cb054641103b98d970836ef1f4efe53f40d68df1d00ec99"));
//#endregion
export { platform_scale_server_exports as n, trackPartnerClickFn as r, authenticateApiKey as t };

//# sourceMappingURL=platform-scale.server-CgQmDq2o.js.map