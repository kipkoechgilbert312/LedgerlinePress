import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/site-moderation.server.ts
/**
* Sitewide reports (scam / suspicious activity), blocks by LedgerlinePress,
* and automatic comment monitoring for copied-content / scam signals.
*/
function text(v) {
	return v == null ? "" : String(v);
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
/** Phrases that suggest plagiarism accusations or scam / fee fraud in comments & posts */
var COPY_PATTERNS = [
	/copied from/i,
	/stolen (from|content|article|post)/i,
	/plagiar/i,
	/from another (site|website|blog|page)/i,
	/this (was|is) (copied|stolen|taken) from/i,
	/republished without/i,
	/original (is|was) (at|on|from)/i
];
var SCAM_PATTERNS = [
	/send (me )?(money|mpesa|m-pesa|bitcoin)/i,
	/pay (to|for) (be )?(shortlist|hired|employed|interview)/i,
	/registration fee/i,
	/processing fee.*(job|visa|work)/i,
	/whatsapp.*(job|loan|forex)/i,
	/guaranteed (returns|profit|employment)/i,
	/wire transfer/i,
	/gift card/i
];
function detectSuspiciousText(body) {
	const s = text(body);
	if (!s || s.length < 8) return null;
	for (const re of COPY_PATTERNS) if (re.test(s)) return {
		reason: "copied_content",
		pattern: re.source
	};
	for (const re of SCAM_PATTERNS) if (re.test(s)) return {
		reason: "scam",
		pattern: re.source
	};
	return null;
}
/** Call after any public comment is saved. Creates monitor hit + optional site_report for staff. */
async function monitorComment(opts) {
	try {
		const rows = await q(`select coalesce(auto_comment_monitor, true) as on from site_settings limit 1`);
		if (rows[0] && !flag(rows[0].on)) return null;
	} catch {}
	const hit = detectSuspiciousText(opts.body);
	if (!hit) return null;
	const hid = id();
	await q(`insert into comment_monitor_hits (id, comment_source, comment_id, post_id, matched_pattern, snippet, status)
     values ($1,$2,$3,$4,$5,$6,'open')`, [
		hid,
		text(opts.source).slice(0, 40),
		text(opts.commentId),
		text(opts.postId),
		hit.pattern.slice(0, 120),
		text(opts.body).slice(0, 400)
	]);
	await q(`insert into site_reports (id, reporter_id, target_type, target_id, reason, details, auto_flagged, status)
     values ($1,'system','comment',$2,$3,$4,true,'open')`, [
		id(),
		text(opts.commentId),
		hit.reason,
		`Auto-monitor (${opts.source}): matched “${hit.pattern}”. Snippet: ${text(opts.body).slice(0, 280)}`
	]);
	return {
		hitId: hid,
		reason: hit.reason
	};
}
var submitSiteReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d0b7dae9c55a9e3626016d55350ff59a11a4e689049ccd348466d9c16900a547"));
var adminListSiteReportsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a651be42ab670b010a30978316c062ebf65d986f76c344911460ecb3a6c2481d"));
var adminActionSiteReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("404514e00e762218a1d060918b1a673ebffa42c34fc1819971b9c65a66db415e"));
var adminResolveMonitorHitFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d1d560607bf3ce4f7b8eadf353a3e7216e9b625941c7e1701cf6126cdc963f3f"));
async function assertNotSiteBlocked(userId) {
	if ((await q(`select reason from site_blocks where user_id = $1 and active = true limit 1`, [userId]))[0]) throw new Error("This account has been blocked by LedgerlinePress following a report of suspicious activity.");
}
//#endregion
export { adminActionSiteReportFn, adminListSiteReportsFn, adminResolveMonitorHitFn, assertNotSiteBlocked, monitorComment, submitSiteReportFn };

//# sourceMappingURL=site-moderation.server-BFC38Ydb.js.map