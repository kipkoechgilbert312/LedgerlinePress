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
export { organizationSchema as n, websiteSchema as r, clientSeoQualityGate as t };

//# sourceMappingURL=seo-schema-zWzH76PF.js.map