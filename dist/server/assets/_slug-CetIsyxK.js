import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { g as getStory } from "./api-functions--Y-h8BAz.js";
import { t as categoryLabel } from "./format-hOCwUd0d.js";
//#region src/routes/story/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-IwcFys1Q.js");
var Route = createFileRoute("/story/$slug")({
	loader: ({ params }) => getStory({ data: params.slug }),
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
		const jsonLd = story ? {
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
		} : null;
		return {
			meta: [
				{ title: `${title} · ${siteName}` },
				{
					name: "description",
					content: description
				},
				{
					name: "robots",
					content: story ? "index,follow" : "noindex"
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
			scripts: jsonLd ? [{
				type: "application/ld+json",
				children: JSON.stringify(jsonLd)
			}] : []
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-CetIsyxK.js.map