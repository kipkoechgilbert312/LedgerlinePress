import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/engagement-extra.ts
var REACTION_TYPES = [
	"like",
	"love",
	"wow",
	"sad",
	"angry",
	"fire"
];
var publicBreakingFn = createServerFn({ method: "GET" }).handler(createSsrRpc("88ca6b71168fb029418322f4cf1eff5687b4457c343b64aafb962f23c8694a94"));
var adminBreakingListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4607bf865c3454e41f5c5a8ba9c8dcb6de66511c7e5a8ecc2c4ac04e16bf330b"));
var adminSaveBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("66322beb59cd5fa3ed600f7780a7472ab013a82b3deb81bdd3e2ea0ccaa22fbb"));
var adminDeleteBreakingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("207249325f4b1fc6a2c4de8291b45b78845dc8f832d5a5b7646ec910d47f965a"));
var adminPublishBreakingStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("5533cce43bd06c239d553564aa03d3f126df6670701bb0a25fdb233fbe19a53f"));
var publicPollsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("807a412ac32d98181d0afcbab92f172b1e12888132387db6134276b052224ca9"));
var adminSavePollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("8f63eec49e702d2ec0cc79dbfb1d45abc89701df6993eca0047c7380fc203e70"));
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("6d353db8dc25e46103628f5302b0faf4e53b66362936e517bbfdbe353c2c974e"));
var reactionCountsFn = createServerFn({ method: "GET" }).validator((input) => input).handler(createSsrRpc("e2f485143c4f464a1ed31e391f0ac8a3d8b50df9d6968f395c1d92ed1263137a"));
var toggleReactionFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("3be8f7d09046776db413557d6ac265df9e6b3780f1fcae3a553435a5e41990c5"));
//#endregion
//#region src/lib/news/seo-schema.ts
function abs(origin, u) {
	if (!u) return "";
	if (u.startsWith("http://") || u.startsWith("https://")) return u;
	const o = (origin || "").replace(/\/$/, "");
	return o ? `${o}${u.startsWith("/") ? u : `/${u}`}` : u;
}
function organizationSchema(origin, chrome, sameAs = []) {
	return {
		"@context": "https://schema.org",
		"@type": "NewsMediaOrganization",
		name: chrome.siteName || "LedgerlinePress",
		url: origin || void 0,
		logo: {
			"@type": "ImageObject",
			url: abs(origin, chrome.logoUrl || "/logo.svg")
		},
		description: chrome.tagline || "Press. Community. Progress.",
		email: chrome.contactEmail || void 0,
		telephone: chrome.contactPhone || void 0,
		sameAs: sameAs.length ? sameAs : void 0,
		publishingPrinciples: abs(origin, "/ethics"),
		diversityPolicy: abs(origin, "/ethics"),
		ethicsPolicy: abs(origin, "/ethics"),
		masthead: abs(origin, "/about"),
		correctionsPolicy: abs(origin, "/corrections")
	};
}
function websiteSchema(origin, chrome) {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: chrome.siteName || "LedgerlinePress",
		url: origin || void 0,
		description: chrome.tagline || "News and community reporting",
		potentialAction: {
			"@type": "SearchAction",
			target: {
				"@type": "EntryPoint",
				urlTemplate: `${(origin || "").replace(/\/$/, "")}/search?q={search_term_string}`
			},
			"query-input": "required name=search_term_string"
		}
	};
}
function clientSeoQualityGate(input) {
	const blockers = [];
	const warnings = [];
	let score = 100;
	const title = (input.title || "").trim();
	const summary = (input.summary || "").trim();
	const body = (input.body || "").trim();
	if (title.length < 12) {
		blockers.push("Title is too short (min ~12 characters).");
		score -= 40;
	} else if (title.length > 70) {
		warnings.push("Title is long for Google SERP (ideal ≤ 70).");
		score -= 5;
	}
	if (summary.length < 40) {
		blockers.push("Meta / dek description is thin (min ~40 characters).");
		score -= 25;
	} else if (summary.length > 160) {
		warnings.push("Meta description is long (ideal ≤ 160).");
		score -= 3;
	}
	if (body.length < 120) {
		blockers.push("Body is too thin for indexing.");
		score -= 30;
	} else if (body.length < 300) {
		warnings.push("Body is short — add context for readers and SEO.");
		score -= 10;
	}
	if (!input.imageUrl) {
		warnings.push("Add a hero image for social shares and News.");
		score -= 8;
	}
	if (input.noindex) {
		blockers.push("noindex is set — page will not rank.");
		score = 0;
	}
	score = Math.max(0, Math.min(100, score));
	return {
		score,
		passed: blockers.length === 0 && score >= 50,
		blockers,
		warnings
	};
}
//#endregion
export { adminBreakingListFn as a, adminSaveBreakingFn as c, publicPollsFn as d, reactionCountsFn as f, REACTION_TYPES as i, adminSavePollFn as l, organizationSchema as n, adminDeleteBreakingFn as o, toggleReactionFn as p, websiteSchema as r, adminPublishBreakingStoryFn as s, clientSeoQualityGate as t, publicBreakingFn as u };

//# sourceMappingURL=seo-schema-BLsAcbpu.js.map