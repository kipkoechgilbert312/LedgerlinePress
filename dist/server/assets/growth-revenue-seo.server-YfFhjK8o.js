import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/growth-revenue-seo.server.ts
/**
* Advanced SEO (59–63), revenue systems (64–75), and competitive engines (76–80).
* Complete workflows — not schema-only.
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
function runSeoQualityGate(input) {
	const blockers = [];
	const warnings = [];
	const checks = {};
	let score = 100;
	const title = clean(text(input.title), 200);
	const summary = clean(text(input.summary), 500);
	const body = text(input.body || "");
	checks.titleLen = title.length;
	if (title.length < 12) {
		blockers.push("title_too_short");
		score -= 40;
	} else if (title.length > 70) {
		warnings.push("title_long_for_serp");
		score -= 5;
	}
	checks.summaryLen = summary.length;
	if (summary.length < 40) {
		blockers.push("meta_description_thin");
		score -= 25;
	}
	checks.bodyLen = body.length;
	if (body.length < 120) {
		blockers.push("body_too_thin");
		score -= 30;
	} else if (body.length < 300) {
		warnings.push("body_short");
		score -= 10;
	}
	if (input.noindex) {
		blockers.push("explicit_noindex");
		score = 0;
	}
	if (input.duplicateOf) {
		blockers.push("duplicate_of_another_listing");
		score = Math.min(score, 20);
	}
	if (!input.imageUrl) {
		warnings.push("missing_og_image");
		score -= 5;
	}
	if (input.canonical && !String(input.canonical).startsWith("http")) warnings.push("canonical_not_absolute");
	score = Math.max(0, Math.min(100, score));
	const passed = blockers.length === 0 && score >= 50;
	return {
		score,
		passed,
		blockers,
		warnings,
		checks
	};
}
async function persistSeoGate(entityType, entityId, result) {
	try {
		await q(`insert into seo_quality_checks (entity_type, entity_id, score, passed, blockers_json, warnings_json, checks_json, checked_at)
       values ($1,$2,$3,$4,$5,$6,$7, now())
       on conflict (entity_type, entity_id) do update set
         score = excluded.score, passed = excluded.passed,
         blockers_json = excluded.blockers_json, warnings_json = excluded.warnings_json,
         checks_json = excluded.checks_json, checked_at = now()`, [
			entityType,
			entityId,
			result.score,
			result.passed,
			JSON.stringify(result.blockers),
			JSON.stringify(result.warnings),
			JSON.stringify(result.checks)
		]);
		if (entityType === "service") await q(`update provider_services set seo_indexable = $1 where id = $2`, [result.passed, entityId]);
		if (entityType === "article") await q(`update articles set seo_indexable = $1 where id = $2`, [result.passed, entityId]);
	} catch {}
}
var checkSeoGateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f7f8896bb5a6b69f8c7286c6fb6a77681fecd7fea2b98e985f4e674d0d113059"));
async function getIndexNowKey() {
	try {
		const r = (await q(`select indexnow_key, indexnow_enabled from site_settings where id = 1`))[0];
		if (r && flag(r.indexnow_enabled) === false) return "";
		let key = text(r?.indexnow_key);
		if (!key || key.length < 8) {
			key = randomBytes(16).toString("hex");
			try {
				await q(`update site_settings set indexnow_key = $1 where id = 1`, [key]);
			} catch {}
		}
		return key;
	} catch {
		return randomBytes(16).toString("hex");
	}
}
var submitIndexNowFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e9ddb85d58d6c029e4f8dc91e5f5afffc1b64f160ca2bc840bc117525d7b84eb"));
async function notifyIndexNowUrls(urls) {
	try {
		const key = await getIndexNowKey();
		if (!key || !urls.length) return;
		const origin = publicOrigin();
		const host = new URL(origin).host;
		const list = urls.filter((u) => u.startsWith("http")).slice(0, 10);
		if (!list.length) return;
		const keyLocation = `${origin}/${key}.txt`;
		const res = await fetch("https://api.indexnow.org/indexnow", {
			method: "POST",
			headers: { "Content-Type": "application/json; charset=utf-8" },
			body: JSON.stringify({
				host,
				key,
				keyLocation,
				urlList: list
			})
		});
		const body = (await res.text()).slice(0, 300);
		for (const url of list) await q(`insert into indexnow_submissions (url, host, key_location, status, response_code, response_body)
         values ($1,$2,$3,$4,$5,$6)`, [
			url,
			host,
			keyLocation,
			res.ok ? "submitted" : "failed",
			res.status,
			body
		]);
	} catch {}
}
async function newsSitemapXml(origin) {
	const rows = await (await getSql())`
    select a.title, a.slug,
           coalesce(a.published_at, a.created_at)::text as published_at,
           coalesce(a.dek, '') as dek,
           coalesce(a.cover_url, '') as cover_url,
           coalesce(p.handle, '') as handle,
           coalesce(p.display_name, p.handle, 'Staff') as display_name,
           coalesce(a.news_keywords, a.category, '') as news_keywords
    from articles a
    left join profiles p on p.user_id = a.author_id
    where a.status = 'approved'
      and coalesce(a.news_eligible, true) = true
      and coalesce(a.seo_indexable, true) = true
      and coalesce(a.published_at, a.created_at) > now() - interval '2 days'
    order by coalesce(a.published_at, a.created_at) desc
    limit 1000
  `;
	const siteName = "Ledgerline";
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${rows.map((r) => {
		const loc = `${origin}/story/${r.slug}`;
		const pub = String(r.published_at).slice(0, 10);
		const keywords = text(r.news_keywords).split(/[,;]/).map((k) => k.trim()).filter(Boolean).slice(0, 10).join(", ");
		return `  <url>
    <loc>${loc}</loc>
    <news:news>
      <news:publication>
        <news:name>${siteName}</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pub}</news:publication_date>
      <news:title>${escapeXml(text(r.title))}</news:title>
      ${keywords ? `<news:keywords>${escapeXml(keywords)}</news:keywords>` : ""}
    </news:news>
  </url>`;
	}).join("\n")}
</urlset>
`;
}
function escapeXml(s) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var listSyndicationChannelsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6d01c88c9b874c5e8262653361a9e1f55ac449d9c0f78d3e9fc0d8a4f5b06240"));
var saveSyndicationChannelFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a3223f40750a8f1c09a20ee361211cef94cf63e11aab82af7b0f157aad9c71d7"));
var pushSyndicationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0a7a12f3ca592f53e22b95042e3231e83ea62cfd36ccd3e874ffa302386bf6de"));
var refreshSearchDemandFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d77091806c2a570e95468ae66610625f6dfc64bbaf56f445a5b388945500e794"));
var listSearchDemandFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4fbc78c39a2badfe9dc6527b069ec7eaf28bf552b48e4dbf5cd087a7c5d37b59"));
var upsertAdvertiserAccountFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4b8439b1cbea451345309ff5c8828446456ca4238679cef62fdbfbf538fa2e98"));
var createAdCampaignFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ffe8275b436d0dc836cbd5b54b4ba6cb8163629896419e2e3d20cc0f770ecf92"));
var listMyCampaignsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bc684d41caab77e617fd6a0c8620870b21f7658f1f20a04cd769165745eeda1d"));
var createSponsoredPlacementFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("223c621f6948b4c343b440eb82abcb73fe373b37ada54b0ef34daa047e6ddbeb"));
var listLiveSponsoredFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("34652d511dc6f2c3cc71a74b650bf669c6c16d0e4dfa8057fc69ab87e414de7c"));
var recordAdYieldFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("75f585f2d123f52efa50ceec2b9f3bf317b0af4af493f281ddc0c458541e3ede"));
var adYieldReportFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("25c85d721669ab5024ea7b040c86a82d1abed85375c0d148b0f8d4b99c966bb8"));
var createLeadOfferFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5607b3b9279e83353b8ad6e3a367fb6fcab15bdc897c19f9f6369ee68c9c791b"));
var purchaseLeadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fdb7fb51f05bdc6bca0848701a9b1127af84e3af39d23da13c08fc5e9e0683d6"));
var listOpenLeadsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ca1942d74a5761b170a6af559282b9b435398f2078d5b6eaa5e779defc2ec849"));
async function recordCommission(sourceType, sourceId, providerUserId, grossCents) {
	try {
		const rule = (await q(`select id, rate_bps, min_cents, max_cents from commission_rules
       where enabled = true and applies_to = $1 limit 1`, [sourceType]))[0];
		const rate = rule ? num(rule.rate_bps) : 1e3;
		let commission = Math.floor(grossCents * rate / 1e4);
		if (rule) {
			commission = Math.max(num(rule.min_cents), commission);
			if (rule.max_cents != null) commission = Math.min(num(rule.max_cents), commission);
		}
		const net = Math.max(0, grossCents - commission);
		await q(`insert into commission_ledger
         (rule_id, source_type, source_id, provider_user_id, gross_cents, commission_cents, net_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,'pending')`, [
			text(rule?.id),
			sourceType,
			sourceId,
			providerUserId,
			grossCents,
			commission,
			net
		]);
		return {
			commission,
			net
		};
	} catch {
		return {
			commission: 0,
			net: grossCents
		};
	}
}
var listCommissionLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("abf01990555cfd5d371dd2b886c24c7885d91f991251860ce8354d5f37093682"));
var generateProviderBiReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("55d20ad41edc08881567cae637f202c447d5f5871fb1e86b93e0e0435256d7c2"));
var listMembershipPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7a838e4000e65829ee3fb4daba6f630cacb5d3ea12504587b2755757b03b02a8"));
var subscribeMembershipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8899b4e8377882a8803565fb6fa2338a9ea294ff15e962219a90bad1ed0a3d6b"));
var submitNewsletterSponsorshipFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5f9cdf9bdbd10c2cb44e26bf6f297db6d64172353ee06f893a7f047227986bab"));
var listJobProductsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("eb4de297aee4afbd33e7a323bdaa4d72016694c0864e5a6ac628fe7ce021c130"));
async function accrueCreatorShare(userId, source, attributableCents, shareBps = 5e3) {
	try {
		await q(`insert into creator_revenue_shares (user_id, period_month, source, attributable_cents, share_bps, payout_cents, status)
       values ($1, date_trunc('month', current_date)::date, $2, $3, $4, $5, 'accrued')
       on conflict (user_id, period_month, source) do update set
         attributable_cents = creator_revenue_shares.attributable_cents + excluded.attributable_cents,
         payout_cents = creator_revenue_shares.payout_cents + excluded.payout_cents`, [
			userId,
			source,
			attributableCents,
			shareBps,
			Math.floor(attributableCents * shareBps / 1e4)
		]);
	} catch {}
}
var flagRevenueFraudFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bde042025619ae1d08302e390424f4ed75a9e43794bef95c0f683d397bbf9c4e"));
var upsertKgEntityFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3e41198866cd5b98529edc9ecd1c58efeb96eb12996b7cadc86bc0f5cb913971"));
var linkKgRelationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("002d97936cae1d2a9b273c773b1de626c6b705b978ae1a777cad1121499a0593"));
var relatedEntitiesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("a1fa08374ee59569e7a1478fb6945f860778b68d039cda14444b008bffce6fd3"));
var recommendServicesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("1ee2c008afdc9ea1048883b74cb7446cddd5bc1d7092389bbc592f0eb47700ab"));
var scanGrowthOpportunitiesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("2cbaa6f55c1e1d0b64f81c9bc0c6c3cd4058e320ceed56a40d7ad14a259cc586"));
var listMyGrowthOpportunitiesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0b29f3193213e5bd755c4a6e31db8b486ee2fd8a64c83d8d4cecc8d763e0fdd8"));
var upsertRevenueForecastFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8a8e35f3a5ce2aba93890271570575e97a236653a1830ad1dc6c37cab1a49c01"));
var revenueDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("69272946a1fa497ed4e74551e3cfd86c25a898eae5d6f9bf0089ae4687f88fa5"));
var recordUnitEconomicsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7115de732edfb37e3c0ae25cb642e2fc7701272e6b3132525b89c237f93bb3b7"));
//#endregion
export { accrueCreatorShare, adYieldReportFn, checkSeoGateFn, createAdCampaignFn, createLeadOfferFn, createSponsoredPlacementFn, flagRevenueFraudFn, generateProviderBiReportFn, linkKgRelationFn, listCommissionLedgerFn, listJobProductsFn, listLiveSponsoredFn, listMembershipPlansFn, listMyCampaignsFn, listMyGrowthOpportunitiesFn, listOpenLeadsFn, listSearchDemandFn, listSyndicationChannelsFn, newsSitemapXml, notifyIndexNowUrls, persistSeoGate, purchaseLeadFn, pushSyndicationFn, recommendServicesFn, recordAdYieldFn, recordCommission, recordUnitEconomicsFn, refreshSearchDemandFn, relatedEntitiesFn, revenueDashboardFn, runSeoQualityGate, saveSyndicationChannelFn, scanGrowthOpportunitiesFn, submitIndexNowFn, submitNewsletterSponsorshipFn, subscribeMembershipFn, upsertAdvertiserAccountFn, upsertKgEntityFn, upsertRevenueForecastFn };

//# sourceMappingURL=growth-revenue-seo.server-YfFhjK8o.js.map