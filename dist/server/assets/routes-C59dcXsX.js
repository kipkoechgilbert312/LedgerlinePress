import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { It as getCrossRecommendationsFn } from "./api-functions-CXlM1jPT.js";
import { t as getHome } from "./home-function-C8toyLLH.js";
import { t as listEnabledNavHrefsFn } from "./enabled-nav-function-xrDp8Qpo.js";
//#region src/routes/index.tsx
var $$splitComponentImporter = () => import("./routes-Dlrozefz.js");
var Route = createFileRoute("/")({
	loader: async () => {
		const [home, enabledNavHrefs, cross] = await Promise.all([
			getHome(),
			listEnabledNavHrefsFn().catch(() => null),
			getCrossRecommendationsFn({ data: {
				placement: "home",
				limit: 8
			} }).catch(() => null)
		]);
		return {
			...home || {},
			enabledNavHrefs,
			crossItems: cross?.items || []
		};
	},
	staleTime: 12e4,
	gcTime: 6e5,
	head: ({ loaderData }) => {
		const name = loaderData?.chrome?.siteName ?? "LedgerlinePress";
		const desc = loaderData?.chrome?.tagline ?? "News, analysis, jobs and local stories — updated continuously.";
		const title = `${name} — News, Jobs & Local Stories`;
		const origin = typeof process !== "undefined" && (process.env.BETTER_AUTH_URL || process.env.SITE_URL) || "";
		const siteUrl = String(origin || "").replace(/\/$/, "") || "https://www.ledgerlinepress.com";
		const pack = [];
		const seen = /* @__PURE__ */ new Set();
		for (const key of [
			"highlights",
			"stories",
			"trending",
			"forYou"
		]) {
			const arr = loaderData?.[key];
			if (!Array.isArray(arr)) continue;
			for (const s of arr) {
				if (!s?.slug || seen.has(s.slug)) continue;
				seen.add(s.slug);
				pack.push(s);
				if (pack.length >= 10) break;
			}
			if (pack.length >= 10) break;
		}
		if (loaderData?.lead?.slug && !seen.has(loaderData.lead.slug)) pack.unshift(loaderData.lead);
		const websiteLd = {
			"@context": "https://schema.org",
			"@type": "WebSite",
			name,
			url: siteUrl,
			description: desc,
			potentialAction: {
				"@type": "SearchAction",
				target: `${siteUrl}/search?q={search_term_string}`,
				"query-input": "required name=search_term_string"
			}
		};
		const orgLd = {
			"@context": "https://schema.org",
			"@type": "NewsMediaOrganization",
			name,
			url: siteUrl,
			description: desc,
			logo: loaderData?.chrome?.logoUrl || void 0
		};
		const itemListLd = pack.length > 0 ? {
			"@context": "https://schema.org",
			"@type": "ItemList",
			itemListElement: pack.slice(0, 10).map((s, i) => ({
				"@type": "ListItem",
				position: i + 1,
				url: `${siteUrl}/story/${s.slug}`,
				name: s.title
			}))
		} : null;
		const scripts = [{
			type: "application/ld+json",
			children: JSON.stringify(websiteLd)
		}, {
			type: "application/ld+json",
			children: JSON.stringify(orgLd)
		}];
		if (itemListLd) scripts.push({
			type: "application/ld+json",
			children: JSON.stringify(itemListLd)
		});
		return {
			meta: [
				{ title },
				{
					name: "description",
					content: desc
				},
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1, viewport-fit=cover"
				},
				{
					property: "og:type",
					content: "website"
				},
				{
					property: "og:title",
					content: title
				},
				{
					property: "og:description",
					content: desc
				},
				{
					property: "og:url",
					content: siteUrl
				},
				{
					name: "twitter:card",
					content: "summary_large_image"
				},
				{
					name: "twitter:title",
					content: title
				},
				{
					name: "twitter:description",
					content: desc
				},
				{
					name: "robots",
					content: "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"
				},
				{
					name: "news_keywords",
					content: "Kenya news, Africa news, jobs, entertainment, business"
				}
			],
			links: [{
				rel: "alternate",
				type: "application/rss+xml",
				title: `${name} RSS`,
				href: "/rss.xml"
			}, {
				rel: "preconnect",
				href: siteUrl
			}],
			scripts
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
/** 50+ discovery headings used across the homepage */
/** "Why this is here" plus a "Not interested" control. Never shown to anonymous visitors. */
/** "Why this is here" for mixed cross-recommendation cards. Shown only when the reader's data explains it. */
//#endregion
export { Route as t };

//# sourceMappingURL=routes-C59dcXsX.js.map