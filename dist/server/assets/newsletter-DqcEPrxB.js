import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { d as getHome } from "./api-functions-C3AETgS6.js";
import { s as getFeatureTermsFn } from "./revenue-features-function-CGgfhDff.js";
//#region src/lib/news/newsletter-tiers-function.ts
var listPremiumNewsletterPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f24e256bed1195c579aa89261af0a651e8ffc1bb2754e1acf6557fc671367d7b"));
var subscribeNewsletterTierFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ba1dede97f90ccf533c8ebd3c47f9e6e4b19f827189ead64a4556201a2b49ab7"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("eec98f84cab0506ed5792954033214b5c33b458c02c6cf0b2c2c0e18bfbdbabd"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9dbce8ceb3aca29d3ff9c62f063cc8f3d71149d59a7cf62f3447b932c25c5125"));
createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("a2b561c4083b5c0b0a55b6492fa8ce65ac7f5e56d74f148b2c19d447453b56ec"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4809b084510565ebb5914705ec88778402a2484a69b2745ebfddd9e4b0cad6a0"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0a9bee3aae504ab7e7cdc9ce53ebbc0fb1f3542d0c1dabbd210f505ba362d7f6"));
//#endregion
//#region src/routes/newsletter.tsx
var $$splitComponentImporter = () => import("./newsletter-DOA_sLyv.js");
var Route = createFileRoute("/newsletter")({
	loader: async () => {
		const [home, plans, terms] = await Promise.all([
			getHome(),
			listPremiumNewsletterPlansFn(),
			getFeatureTermsFn({ data: { key: "newsletter" } })
		]);
		return {
			chrome: home.chrome,
			plans: plans.plans,
			terms: terms?.terms ?? null
		};
	},
	head: () => ({ meta: [{ title: "Newsletter · Ledgerline" }, {
		name: "description",
		content: "Free tips and premium digests — daily brief, business, and sports."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { subscribeNewsletterTierFn as n, Route as t };

//# sourceMappingURL=newsletter-DqcEPrxB.js.map