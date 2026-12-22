import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/lib/news/compare-function.ts
var compareServicesFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("281f4116f86e064a458eb158ed07344553183f49e178cbe12616834612c1d043"));
//#endregion
//#region src/routes/compare.tsx
var $$splitComponentImporter = () => import("./compare-VFErmVoA.js");
var Route = createFileRoute("/compare")({
	validateSearch: (s) => ({ ids: typeof s.ids === "string" ? s.ids : void 0 }),
	loaderDeps: ({ search }) => search,
	loader: async ({ deps }) => {
		const home = await getHome();
		if (!deps.ids || deps.ids.split(",").filter(Boolean).length < 2) return {
			chrome: home.chrome,
			services: []
		};
		try {
			const result = await compareServicesFn({ data: { ids: deps.ids } });
			return {
				chrome: home.chrome,
				services: result.services
			};
		} catch {
			return {
				chrome: home.chrome,
				services: []
			};
		}
	},
	head: () => ({ meta: [{ title: "Compare services · Ledgerline" }, {
		name: "description",
		content: "Compare prices, availability, location and quality of services side by side."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=compare-BIo9qWWJ.js.map