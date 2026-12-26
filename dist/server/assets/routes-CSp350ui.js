import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as getHome } from "./home-function-DQi2QW-y.js";
import { t as listEnabledNavHrefsFn } from "./enabled-nav-function-pJb-zxaA.js";
//#region src/routes/index.tsx
var $$splitComponentImporter = () => import("./routes-CtM259tt.js");
var Route = createFileRoute("/")({
	loader: async () => {
		const work = Promise.all([getHome(), listEnabledNavHrefsFn().catch(() => null)]).catch(() => [null, null]);
		let timer;
		const winner = await Promise.race([work, new Promise((resolve) => {
			timer = setTimeout(() => resolve(null), 1500);
		})]);
		if (timer) clearTimeout(timer);
		if (!winner) return {
			deferred: true,
			enabledNavHrefs: null
		};
		const [home, enabledNavHrefs] = winner;
		return {
			...home || {},
			enabledNavHrefs
		};
	},
	pendingMs: 0,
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
//#endregion
export { Route as t };

//# sourceMappingURL=routes-CSp350ui.js.map