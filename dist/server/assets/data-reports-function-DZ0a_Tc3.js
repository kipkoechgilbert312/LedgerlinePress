import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/data-reports-function.ts?tss-serverfn-split
var server = () => import("./revenue-all-complete.server-CqTT08yS.js");
var listDataReportsFn_createServerFn_handler = createServerRpc({
	id: "76c2f1d98995f255d008c66d2701a02efb2d89a398ab6157cc74622d2041f3c0",
	name: "listDataReportsFn",
	filename: "src/lib/news/data-reports-function.ts"
}, (opts) => listDataReportsFn.__executeServer(opts));
var listDataReportsFn = createServerFn({ method: "GET" }).handler(listDataReportsFn_createServerFn_handler, async () => (await server()).listDataReportsFn());
var startDataReportPurchaseFn_createServerFn_handler = createServerRpc({
	id: "ac31869b7633b7dbae794ce3d7a0a0a8d3dfb9472ca4875466b4ba07877a133d",
	name: "startDataReportPurchaseFn",
	filename: "src/lib/news/data-reports-function.ts"
}, (opts) => startDataReportPurchaseFn.__executeServer(opts));
var startDataReportPurchaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(startDataReportPurchaseFn_createServerFn_handler, async ({ data }) => (await server()).startDataReportPurchaseFn({ data }));
//#endregion
export { listDataReportsFn_createServerFn_handler, startDataReportPurchaseFn_createServerFn_handler };

//# sourceMappingURL=data-reports-function-DZ0a_Tc3.js.map