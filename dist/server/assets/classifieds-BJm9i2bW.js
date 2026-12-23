import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome, rt as listHubCategoriesFn } from "./api-functions-xwkr_C8_.js";
import { c as listClassifiedsFn } from "./revenue-features-function-UQJapYoD.js";
//#region src/routes/classifieds/index.tsx
var $$splitComponentImporter = () => import("./classifieds-Dy5QaNMB.js");
var Route = createFileRoute("/classifieds/")({
	loader: async () => {
		try {
			const [home, data, cats] = await Promise.all([
				getHome(),
				listClassifiedsFn({ data: {} }).catch(() => ({
					categories: [],
					listings: []
				})),
				listHubCategoriesFn({ data: { hubKey: "soko" } }).catch(() => [])
			]);
			return {
				chrome: home.chrome,
				listings: data.listings || [],
				hubCats: Array.isArray(cats) ? cats : []
			};
		} catch {
			return {
				chrome: void 0,
				listings: [],
				hubCats: []
			};
		}
	},
	head: () => ({ meta: [{ title: "SokoHub · Listings · LedgerlinePress" }, {
		name: "description",
		content: "Browse local marketplace listings on SokoHub."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=classifieds-BJm9i2bW.js.map