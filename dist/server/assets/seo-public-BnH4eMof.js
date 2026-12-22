import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
//#region src/lib/news/seo-public.ts
var seo_public_exports = /* @__PURE__ */ __exportAll({
	organizationJsonLd: () => organizationJsonLd,
	publicSeoFn: () => publicSeoFn
});
function organizationJsonLd(seo, origin) {
	const logo = seo.logoUrl.startsWith("http") ? seo.logoUrl : `${origin}${seo.logoUrl.startsWith("/") ? "" : "/"}${seo.logoUrl}`;
	const o = origin.replace(/\/$/, "");
	return {
		"@context": "https://schema.org",
		"@type": "NewsMediaOrganization",
		name: seo.siteName,
		url: o,
		logo: {
			"@type": "ImageObject",
			url: logo
		},
		description: seo.organizationDescription || seo.tagline,
		sameAs: seo.organizationSameAs?.length ? seo.organizationSameAs : void 0,
		publishingPrinciples: `${o}/ethics`,
		ethicsPolicy: `${o}/ethics`,
		masthead: `${o}/about`,
		correctionsPolicy: `${o}/corrections`,
		diversityPolicy: `${o}/ethics`
	};
}
var publicSeoFn = createServerFn({ method: "GET" }).handler(createSsrRpc("5b3f74dcc7ca497f7caf4f5c1a0c1bfdafad1df78052eedf49385db0b27e2127"));
//#endregion
export { publicSeoFn as n, seo_public_exports as r, organizationJsonLd as t };

//# sourceMappingURL=seo-public-BnH4eMof.js.map