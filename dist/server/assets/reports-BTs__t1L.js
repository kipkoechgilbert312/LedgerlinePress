import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
//#region src/lib/news/data-reports-function.ts
var listDataReportsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("76c2f1d98995f255d008c66d2701a02efb2d89a398ab6157cc74622d2041f3c0"));
var startDataReportPurchaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("ac31869b7633b7dbae794ce3d7a0a0a8d3dfb9472ca4875466b4ba07877a133d"));
//#endregion
//#region src/routes/reports/index.tsx
var $$splitComponentImporter = () => import("./reports-i-EUZ5t4.js");
var Route = createFileRoute("/reports/")({
	loader: async () => {
		const home = await getHome();
		const products = await listDataReportsFn().catch(() => []);
		return {
			chrome: home.chrome,
			products
		};
	},
	head: () => ({ meta: [{ title: "Data reports · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { startDataReportPurchaseFn as n, Route as t };

//# sourceMappingURL=reports-BTs__t1L.js.map