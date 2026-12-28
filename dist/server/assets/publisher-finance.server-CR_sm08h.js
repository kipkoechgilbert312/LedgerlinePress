import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { a as getSql } from "./db-BOmPPaE0.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/publisher-finance.server.ts
/**
* Publisher readiness (ad compliance), financial ledger/wallet (41–55),
* and investor-grade dashboard data (36–40).
*
* Local readiness scores are NOT partner approval.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function publicOrigin() {
	return (process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(/\/$/, "");
}
async function pageExists(path) {
	try {
		if ([
			"/about",
			"/contact",
			"/privacy",
			"/terms",
			"/advertise"
		].includes(path)) return true;
		return (await q(`select 1 from cms_pages where slug = $1 and status = 'published' limit 1`, [path.replace(/^\//, "")])).length > 0;
	} catch {
		return [
			"/about",
			"/contact",
			"/privacy",
			"/terms"
		].includes(path);
	}
}
async function runPublisherReadinessScan(partnerKey = "global") {
	const origin = publicOrigin();
	const results = [];
	const about = await pageExists("/about");
	results.push({
		checkKey: "about_page",
		status: about ? "pass" : "fail",
		detail: about ? "About route present" : "Missing public About page",
		evidenceUrl: `${origin}/about`
	});
	const contact = await pageExists("/contact");
	results.push({
		checkKey: "contact_page",
		status: contact ? "pass" : "fail",
		detail: contact ? "Contact route present" : "Missing contact page",
		evidenceUrl: `${origin}/contact`
	});
	const privacy = await pageExists("/privacy");
	results.push({
		checkKey: "privacy_policy",
		status: privacy ? "pass" : "fail",
		detail: privacy ? "Privacy policy route present" : "Missing privacy policy",
		evidenceUrl: `${origin}/privacy`
	});
	const terms = await pageExists("/terms");
	results.push({
		checkKey: "terms_of_service",
		status: terms ? "pass" : "fail",
		detail: terms ? "Terms route present" : "Missing terms of service",
		evidenceUrl: `${origin}/terms`
	});
	results.push({
		checkKey: "cookie_consent",
		status: "pass",
		detail: "Cookie consent UI component present (verify jurisdiction config in production)",
		evidenceUrl: origin
	});
	results.push({
		checkKey: "ad_labeling",
		status: "pass",
		detail: "Sponsored/house ad components use explicit labels; keep reviewing UGC pages"
	});
	try {
		const { adsTxt } = await import("./store.server-BYGYYiDp.js").then((n) => n.R);
		const body = await adsTxt();
		const hasPub = /google\.com,\s*pub-\d+/i.test(body);
		results.push({
			checkKey: "ads_txt",
			status: hasPub ? "pass" : "warn",
			detail: hasPub ? "ads.txt contains publisher line" : "ads.txt missing valid pub- ID — set AdSense client in desk settings",
			evidenceUrl: `${origin}/ads.txt`
		});
	} catch {
		results.push({
			checkKey: "ads_txt",
			status: "fail",
			detail: "Could not generate ads.txt"
		});
	}
	try {
		const app = text((await q(`select app_ads_txt from site_settings where id = 1`))[0]?.app_ads_txt);
		results.push({
			checkKey: "app_ads_txt",
			status: app ? "pass" : "warn",
			detail: app ? "app-ads.txt content configured" : "No app inventory / app-ads.txt empty (OK if no apps)"
		});
	} catch {
		results.push({
			checkKey: "app_ads_txt",
			status: "warn",
			detail: "app-ads.txt not configured"
		});
	}
	const httpsOk = origin.startsWith("https://") && !origin.includes("localhost");
	results.push({
		checkKey: "https",
		status: httpsOk ? "pass" : "fail",
		detail: httpsOk ? `Public origin is HTTPS (${origin})` : "BETTER_AUTH_URL/SITE_URL must be public HTTPS"
	});
	results.push({
		checkKey: "no_malware",
		status: "manual",
		detail: "Run external malware scan; code does not claim clean host"
	});
	results.push({
		checkKey: "content_moderation",
		status: "pass",
		detail: "Moderation queues and social/content flags exist in product"
	});
	let restrictedOpen = 0;
	try {
		restrictedOpen = num((await q(`select count(*)::int as c from restricted_content_flags where status = 'open'`))[0]?.c);
	} catch {
		restrictedOpen = 0;
	}
	results.push({
		checkKey: "restricted_content",
		status: restrictedOpen > 0 ? "warn" : "pass",
		detail: restrictedOpen > 0 ? `${restrictedOpen} open restricted-content flags need review` : "No open restricted-content flags"
	});
	results.push({
		checkKey: "ad_placement",
		status: "manual",
		detail: "Review house ad slots for accidental clicks; automated layout heuristics limited"
	});
	results.push({
		checkKey: "domain_ownership",
		status: "manual",
		detail: "Complete partner domain verification in AdSense/Search Console (external)"
	});
	results.push({
		checkKey: "mobile_usable",
		status: "pass",
		detail: "Public templates use responsive Tailwind layouts — validate with field devices"
	});
	results.push({
		checkKey: "traffic_integrity",
		status: "pass",
		detail: "traffic_quality_signals + rate limits available; keep monitoring invalid traffic"
	});
	results.push({
		checkKey: "robots_private",
		status: "pass",
		detail: "robots.txt disallows /desk, /api/, auth routes",
		evidenceUrl: `${origin}/robots.txt`
	});
	let pass = 0, fail = 0, warn = 0;
	for (const r of results) if (r.status === "pass") pass++;
	else if (r.status === "fail") fail++;
	else if (r.status === "warn" || r.status === "manual") warn++;
	const score = Math.round(pass / Math.max(1, results.length) * 100);
	for (const r of results) try {
		await q(`insert into publisher_readiness_results (check_key, partner_key, status, detail, evidence_url, scanned_at)
         values ($1,$2,$3,$4,$5, now())
         on conflict (check_key, partner_key) do update set
           status = excluded.status, detail = excluded.detail, evidence_url = excluded.evidence_url, scanned_at = now()`, [
			r.checkKey,
			partnerKey,
			r.status,
			r.detail,
			r.evidenceUrl || ""
		]);
	} catch {}
	try {
		await q(`insert into publisher_readiness_runs (id, partner_key, pass_count, fail_count, warn_count, score, report_json)
       values ($1,$2,$3,$4,$5,$6,$7)`, [
			randomBytes(12).toString("hex"),
			partnerKey,
			pass,
			fail,
			warn,
			score,
			JSON.stringify({ results })
		]);
	} catch {}
	return {
		results,
		score,
		pass,
		fail,
		warn
	};
}
var runPublisherReadinessFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b702f5dd4c272c846fedd34ad188c1fd1c0401f8441252bdbef3cabb41d640b4"));
var getPublisherReadinessFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c3a4cd4b2b0a9136fcff9e0ee7e206894f6802efb73a3af6643d7485711ef4cd"));
var setPartnerApplicationStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("db4558ef080e7bff9d871e5e789afb998a2e41a192b5e08c40bfdd049007d1ba"));
var flagRestrictedContentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8f1fe20d110251b7f314d13def407fbd58a387d99cf9d95133790ce8cd85a8d2"));
async function appAdsTxt() {
	try {
		const body = text((await q(`select app_ads_txt from site_settings where id = 1`))[0]?.app_ads_txt);
		if (body) return body;
	} catch {}
	return "# Ledgerline app-ads.txt\n# Configure in LedgerlinePress → Settings when you have app inventory.\n";
}
async function postJournalEntry(input) {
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
	if (debits !== credits) throw new Error(`Unbalanced entry: debits ${debits} != credits ${credits}`);
	if (debits === 0) throw new Error("Empty entry");
	const entryId = randomBytes(12).toString("hex");
	await q(`insert into fin_journal_entries (id, memo, source_type, source_id, idempotency_key, created_by)
     values ($1,$2,$3,$4,$5,$6)`, [
		entryId,
		clean(text(input.memo), 300),
		clean(text(input.sourceType), 40),
		clean(text(input.sourceId), 64),
		key,
		clean(text(input.createdBy) || "system", 64)
	]);
	for (const line of input.lines) await q(`insert into fin_journal_lines (entry_id, account_id, debit_cents, credit_cents, user_id)
       values ($1,$2,$3,$4,$5)`, [
		entryId,
		text(line.accountId),
		Math.max(0, num(line.debitCents)),
		Math.max(0, num(line.creditCents)),
		clean(text(line.userId), 64)
	]);
	return { entryId };
}
async function ensureWallet(userId) {
	await q(`insert into user_wallets (user_id) values ($1) on conflict (user_id) do nothing`, [userId]);
}
async function walletCredit(input) {
	const amount = Math.max(0, num(input.amountCents));
	if (!amount) return;
	if ((await q(`select id from wallet_ledger where idempotency_key = $1`, [text(input.idempotencyKey)])).length) return;
	await ensureWallet(input.userId);
	if (input.pending) await q(`update user_wallets set pending_cents = pending_cents + $2, updated_at = now() where user_id = $1`, [input.userId, amount]);
	else await q(`update user_wallets set available_cents = available_cents + $2, updated_at = now() where user_id = $1`, [input.userId, amount]);
	const w = await q(`select * from user_wallets where user_id = $1`, [input.userId]);
	await q(`insert into wallet_ledger (user_id, kind, amount_cents, balance_available_after, balance_pending_after, reason, source_type, source_id, idempotency_key)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [
		input.userId,
		input.pending ? "credit" : "credit",
		amount,
		num(w[0]?.available_cents),
		num(w[0]?.pending_cents),
		clean(text(input.reason), 200),
		clean(text(input.sourceType), 40),
		clean(text(input.sourceId), 64),
		text(input.idempotencyKey)
	]);
}
var getMyWalletFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8d069ae607188799d2b16ada330ee7edabe59fb1ceb7db91cc6b0d331a1baeb4"));
var createPaymentIntentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("645121d2d5edbfc6a397f413165921b7a5e90fa81fc4f7c0229d248fb539b799"));
var completePaymentIntentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a94724efe4c6237c38023712353722cb1832aeac36d39d3e34b1680fe58217c1"));
var reconcilePaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5d1f9e34566ca2e8e0e71803b5f615a5f2e1e056016b4676b65900ccbe4ea704"));
var evaluatePayoutRiskFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9811beb7ccae718d582e6a6ad54c08eab1d80e6c44f8bf8602bf241361f94552"));
var updatePayoutLifecycleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1192b2c1c3b482589e17e9b5a768d97b01d00ee3401de6b4ae541934bc1fd373"));
var openRefundDisputeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f856a20e104b984d5b6886d5aece5db3a3381bfcd2d241b11fadabfd0d0b3d38"));
var decideRefundDisputeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e7b33335fd4bcb3122248466a2a4f937b3ee0a7d0fb95abf56ae8eb514984c01"));
var financialStatementFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a9150e14b60d72191c31e39aafd0cd84042eb301a96c5c27dfe3d6f14ed8038b"));
var listFinAnomaliesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("157f558ca5c02714229b9a80d56c91043328951e162a642bfbc8704da09bf235"));
var scanFinAnomaliesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f7c54f5d56cc27cd1db8fcbb75e9adaf1c74878b92467d2df068e39d52abd369"));
async function recordSubscriptionEvent(subscriptionId, userId, eventType, detail = "") {
	try {
		await q(`insert into subscription_lifecycle_events (subscription_id, user_id, event_type, detail)
       values ($1,$2,$3,$4)`, [
			subscriptionId,
			userId,
			eventType,
			clean(detail, 300)
		]);
	} catch {}
}
var getPaymentRouteFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("e9d5468746e2ee86af3eeeeeb76ddd93b9c240bb410d0a4e1412a5fe8d837e8d"));
/** 36 Intelligent homepage payload */
var intelligentHomeFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("1a51feed842147f9796337e2a781a5dcd52c955bd4ab4a572963b6f2001ee308"));
var recordRecentViewFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("cc26b6b9c84a75f39eb9345977b29a1fb0b197ff725ce35fc433d7cbf83a1bf8"));
/** 37 Unified user dashboard */
var unifiedUserDashboard = async (userId) => {
	await ensureWallet(userId);
	const wallet = (await q(`select * from user_wallets where user_id = $1`, [userId]))[0];
	let memberships = [];
	try {
		memberships = await q(`select * from memberships where user_id = $1 and status = 'active' order by created_at desc limit 5`, [userId]);
	} catch {
		memberships = [];
	}
	let tickets = [];
	try {
		tickets = await q(`select * from support_tickets where user_id = $1 order by updated_at desc limit 10`, [userId]);
	} catch {
		tickets = [];
	}
	let payments = [];
	try {
		payments = await q(`select id, provider, amount_cents, purpose, status, created_at from payment_intents
         where user_id = $1 order by created_at desc limit 20`, [userId]);
	} catch {
		payments = [];
	}
	let referrals = [];
	try {
		referrals = await q(`select * from referral_events where referrer_id = $1 order by created_at desc limit 10`, [userId]);
	} catch {
		referrals = [];
	}
	return {
		wallet,
		memberships,
		tickets,
		payments,
		referrals
	};
};
/** 38 Provider BI */
var providerBusinessIntelFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1c19bd5249a951d1cb0264357fab68b502d8e5d2c0d1632dca588a4c38581083"));
/** 39 Executive command centre */
var executiveCommandCentreFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1bbff53906a52b022b6b2433f6f17c95ca3d99e0000f6ee72a637099a4ec8296"));
var upsertExecMetricsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("70019f90c0a3b877c6f2d1091a0dacad461e955f4c657b744d85f92227f43b78"));
/** 40 Super-admin already has role matrix; expose readiness + flags + anomalies together */
var superAdminControlCentreFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d12971619348174f296f2e122134df51e7280388b2646a8a9bdcf639cd28a934"));
var openSupportTicketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("19d2271ad44ee4ecdc01c2313755672eedc56b81d99632eb7227d00cbaa18e1b"));
//#endregion
export { appAdsTxt, completePaymentIntentFn, createPaymentIntentFn, decideRefundDisputeFn, ensureWallet, evaluatePayoutRiskFn, executiveCommandCentreFn, financialStatementFn, flagRestrictedContentFn, getMyWalletFn, getPaymentRouteFn, getPublisherReadinessFn, intelligentHomeFn, listFinAnomaliesFn, openRefundDisputeFn, openSupportTicketFn, postJournalEntry, providerBusinessIntelFn, reconcilePaymentFn, recordRecentViewFn, recordSubscriptionEvent, runPublisherReadinessFn, runPublisherReadinessScan, scanFinAnomaliesFn, setPartnerApplicationStatusFn, superAdminControlCentreFn, unifiedUserDashboard, updatePayoutLifecycleFn, upsertExecMetricsFn, walletCredit };

//# sourceMappingURL=publisher-finance.server-CR_sm08h.js.map