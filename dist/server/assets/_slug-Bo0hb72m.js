import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { r as redirect } from "./redirect-jkG3vMHM.js";
import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { v as getStory } from "./api-functions-CBM3cqiq.js";
import { t as categoryLabel } from "./format-BOmH2uoT.js";
import { n as resolveSlugRedirectFn } from "./seo-manager-C7myHASn.js";
import { t as useCurrentUser } from "./use-current-user-CQKN-YeO.js";
import { a as myShareCodeFn, t as claimShareFn } from "./finance-ops-function-CdDYWl-W.js";
//#region src/components/share-referral.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var KEY = "llp.share";
function ShareReferralTracker() {
	const user = useCurrentUser();
	(0, import_react.useEffect)(() => {
		try {
			const url = new URL(window.location.href);
			const code = url.searchParams.get("s");
			const slug = url.pathname.match(/^\/story\/([^/]+)/)?.[1];
			if (code && slug && !localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({
				code,
				slug: decodeURIComponent(slug)
			}));
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let saved = null;
		try {
			saved = JSON.parse(localStorage.getItem(KEY) || "null");
		} catch {
			return;
		}
		if (!saved) return;
		claimShareFn({ data: saved }).then(() => localStorage.removeItem(KEY)).catch(() => {});
	}, [user]);
	return null;
}
/** Adds the signed-in reader's code to a share URL. */
function useShareUrl(url) {
	const user = useCurrentUser();
	const [code, setCode] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return setCode("");
		myShareCodeFn().then((r) => setCode(r.code)).catch(() => {});
	}, [user]);
	if (!code || !url) return url;
	return `${url}${url.includes("?") ? "&" : "?"}s=${encodeURIComponent(code)}`;
}
//#endregion
//#region src/routes/story/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-Ci1IpWa7.js");
var Route = createFileRoute("/story/$slug")({
	loader: async ({ params }) => {
		const data = await getStory({ data: params.slug });
		if (!data?.story) {
			const slug = await resolveSlugRedirectFn({ data: params.slug });
			if (slug && slug !== params.slug) throw redirect({
				to: "/story/$slug",
				params: { slug },
				statusCode: 301
			});
		}
		return data;
	},
	head: ({ loaderData }) => {
		const story = loaderData?.story;
		const chrome = loaderData?.chrome;
		const siteName = chrome?.siteName || "Ledgerline";
		const origin = chrome?.siteUrl || chrome?.publicUrl || typeof process !== "undefined" && process.env.BETTER_AUTH_URL || typeof process !== "undefined" && process.env.SITE_URL || typeof process !== "undefined" && process.env.PUBLIC_SITE_URL || "";
		const abs = (u) => {
			if (!u) return "";
			if (u.startsWith("http://") || u.startsWith("https://")) return u;
			if (!origin) return u;
			return `${String(origin).replace(/\/$/, "")}${u.startsWith("/") ? u : `/${u}`}`;
		};
		const title = story ? `${story.seoTitle || story.title}` : siteName;
		const description = story ? (story.shareDescription || story.seoDescription || story.dek || "A Ledgerline story.").slice(0, 300) : siteName;
		const photos = Array.isArray(story?.photos) ? story.photos : typeof story?.photos === "string" ? (() => {
			try {
				return JSON.parse(story.photos);
			} catch {
				return [];
			}
		})() : [];
		const imageRaw = story?.shareImage || story?.heroUrl || photos[0] || chrome?.logoUrl || "/og.jpg";
		const image = abs(String(imageRaw));
		const image2 = photos[1] ? abs(String(photos[1])) : "";
		const url = story?.canonical || (story ? abs(`/story/${story.slug}`) : abs("/"));
		const isRecipe = String(story?.postFormat || "").toLowerCase() === "recipe";
		const recipeData = story?.recipe;
		let jsonLd = null;
		if (story && isRecipe && recipeData) try {
			if (story.jsonLd && String(story.jsonLd).includes("\"Recipe\"")) jsonLd = null;
			else jsonLd = {
				"@context": "https://schema.org",
				"@type": "Recipe",
				name: story.title,
				description,
				image: [image, image2].filter(Boolean),
				author: story.authorName ? {
					"@type": "Person",
					name: story.authorName
				} : void 0,
				datePublished: story.publishedOn || story.publishedAt || void 0,
				dateModified: story.updatedOn || story.updatedAt || void 0,
				recipeYield: String(recipeData.servings || 1),
				recipeIngredient: (recipeData.ingredients || []).filter(Boolean),
				recipeInstructions: (recipeData.steps || []).filter(Boolean).map((t, i) => ({
					"@type": "HowToStep",
					position: i + 1,
					text: t
				})),
				recipeCuisine: recipeData.cuisine || void 0,
				recipeCategory: recipeData.course || categoryLabel(story.category),
				prepTime: recipeData.prepTimeMin ? `PT${recipeData.prepTimeMin}M` : void 0,
				cookTime: recipeData.cookTimeMin ? `PT${recipeData.cookTimeMin}M` : void 0,
				totalTime: recipeData.totalTimeMin || recipeData.prepTimeMin || recipeData.cookTimeMin ? `PT${recipeData.totalTimeMin || recipeData.prepTimeMin + recipeData.cookTimeMin}M` : void 0,
				nutrition: recipeData.calories > 0 ? {
					"@type": "NutritionInformation",
					calories: `${recipeData.calories} calories`
				} : void 0,
				publisher: {
					"@type": "Organization",
					name: siteName,
					logo: {
						"@type": "ImageObject",
						url: abs(chrome?.logoUrl || "/logo.svg")
					}
				},
				mainEntityOfPage: url,
				isAccessibleForFree: true
			};
		} catch {
			jsonLd = null;
		}
		else if (story) jsonLd = {
			"@context": "https://schema.org",
			"@type": "NewsArticle",
			headline: story.title,
			articleSection: categoryLabel(story.category),
			isAccessibleForFree: true,
			description,
			datePublished: story.publishedOn || story.publishedAt || void 0,
			dateModified: story.updatedOn || story.updatedAt || void 0,
			author: story.authorName ? {
				"@type": "Person",
				name: story.authorName
			} : void 0,
			publisher: {
				"@type": "Organization",
				name: siteName,
				logo: {
					"@type": "ImageObject",
					url: abs(chrome?.logoUrl || "/logo.svg")
				}
			},
			mainEntityOfPage: url,
			image: [image, image2].filter(Boolean)
		};
		return {
			meta: [
				{ title: `${title} · ${siteName}` },
				{
					name: "description",
					content: description
				},
				{
					name: "robots",
					content: story ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex"
				},
				{
					property: "og:site_name",
					content: siteName
				},
				{
					property: "og:title",
					content: title
				},
				{
					property: "og:description",
					content: description
				},
				{
					property: "og:type",
					content: "article"
				},
				{
					property: "og:url",
					content: url
				},
				{
					property: "og:image",
					content: image
				},
				{
					property: "og:image:secure_url",
					content: image
				},
				{
					property: "og:image:width",
					content: "1200"
				},
				{
					property: "og:image:height",
					content: "630"
				},
				{
					property: "og:image:alt",
					content: title
				},
				...image2 ? [{
					property: "og:image",
					content: image2
				}] : [],
				{
					property: "article:published_time",
					content: String(story?.publishedOn || "")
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
					content: description
				},
				{
					name: "twitter:image",
					content: image
				},
				{
					name: "twitter:image:alt",
					content: title
				}
			],
			links: url ? [{
				rel: "canonical",
				href: url
			}] : [],
			scripts: [...jsonLd ? [jsonLd] : [], ...story && !isRecipe ? [{
				"@context": "https://schema.org",
				"@type": "BreadcrumbList",
				itemListElement: [
					["Home", abs("/")],
					[categoryLabel(story.category), abs(`/category/${story.category}`)],
					[story.title, url]
				].map(([name, item], i) => ({
					"@type": "ListItem",
					position: i + 1,
					name,
					item
				}))
			}] : []].map((d) => ({
				type: "application/ld+json",
				children: JSON.stringify(d)
			}))
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
/** Share the current story to a network in a new window (used by the story share buttons). */
//#endregion
export { ShareReferralTracker as n, useShareUrl as r, Route as t };

//# sourceMappingURL=_slug-Bo0hb72m.js.map