import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/seo-public.ts?tss-serverfn-split
/**
* Public SEO helpers for Google discovery (verification, Organization JSON-LD).
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getPublicSeo() {
	try {
		const r = (await (await getSql())`select * from site_settings where id = 1`)[0] || {};
		let sameAs = [];
		try {
			const parsed = JSON.parse(String(r.organization_same_as || "[]"));
			if (Array.isArray(parsed)) sameAs = parsed.map(String).filter(Boolean).slice(0, 20);
		} catch {
			sameAs = [];
		}
		let editors = [
			"markdown",
			"richtext",
			"block"
		];
		try {
			const e = JSON.parse(String(r.enabled_editors || "[]"));
			if (Array.isArray(e) && e.length) editors = e.map(String);
		} catch {}
		return {
			siteName: text(r.site_name) || "Ledgerline",
			tagline: text(r.tagline),
			logoUrl: text(r.logo_url) || "/logo.svg",
			googleSiteVerification: text(r.google_site_verification),
			bingSiteVerification: text(r.bing_site_verification),
			yandexVerification: text(r.yandex_verification),
			seoTitleSuffix: text(r.seo_title_suffix),
			organizationDescription: text(r.organization_description) || text(r.tagline),
			organizationSameAs: sameAs,
			defaultOgImage: text(r.default_og_image) || "/og.jpg",
			seoKeywords: text(r.seo_keywords),
			recipesEnabled: r.recipes_enabled === void 0 || r.recipes_enabled === null ? true : flag(r.recipes_enabled),
			articleFormatEnabled: r.article_format_enabled === void 0 || r.article_format_enabled === null ? true : flag(r.article_format_enabled),
			enabledEditors: editors,
			defaultEditor: text(r.default_editor) || "markdown"
		};
	} catch {
		return {
			siteName: "Ledgerline",
			tagline: "",
			logoUrl: "/logo.svg",
			googleSiteVerification: "",
			bingSiteVerification: "",
			yandexVerification: "",
			seoTitleSuffix: "",
			organizationDescription: "",
			organizationSameAs: [],
			defaultOgImage: "/og.jpg",
			seoKeywords: "",
			recipesEnabled: true,
			articleFormatEnabled: true,
			enabledEditors: [
				"markdown",
				"richtext",
				"block"
			],
			defaultEditor: "markdown"
		};
	}
}
var publicSeoFn_createServerFn_handler = createServerRpc({
	id: "5b3f74dcc7ca497f7caf4f5c1a0c1bfdafad1df78052eedf49385db0b27e2127",
	name: "publicSeoFn",
	filename: "src/lib/news/seo-public.ts"
}, (opts) => publicSeoFn.__executeServer(opts));
var publicSeoFn = createServerFn({ method: "GET" }).handler(publicSeoFn_createServerFn_handler, async () => getPublicSeo());
//#endregion
export { publicSeoFn_createServerFn_handler };

//# sourceMappingURL=seo-public-Bht8cusP.js.map