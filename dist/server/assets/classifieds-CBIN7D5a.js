import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { it as listHubCategoriesFn, p as getHome } from "./api-functions-CFSt0ucL.js";
import { c as listClassifiedsFn } from "./revenue-features-function-D-oJTVDa.js";
//#region src/routes/classifieds/index.tsx
var $$splitComponentImporter = () => import("./classifieds-amz0coQG.js");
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

//# sourceMappingURL=classifieds-CBIN7D5a.js.map