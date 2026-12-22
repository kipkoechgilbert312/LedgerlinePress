import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/site-moderation-function.ts?tss-serverfn-split
var submitSiteReportFn_createServerFn_handler = createServerRpc({
	id: "56a1919c6995285718b3fa72fbad847e0cacae09ab7ce4a6abee634ada87d54e",
	name: "submitSiteReportFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => submitSiteReportFn.__executeServer(opts));
var submitSiteReportFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitSiteReportFn_createServerFn_handler, async ({ data }) => {
	return (await import("./site-moderation.server-CPzrMN2C.js")).submitSiteReportFn({ data });
});
var adminListSiteReportsFn_createServerFn_handler = createServerRpc({
	id: "e5c131cb22e54d4ee6bf70a728f3d5bbb39abc1c10284343536330406e4456c3",
	name: "adminListSiteReportsFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminListSiteReportsFn.__executeServer(opts));
var adminListSiteReportsFn = createServerFn({ method: "GET" }).handler(adminListSiteReportsFn_createServerFn_handler, async () => {
	return (await import("./site-moderation.server-CPzrMN2C.js")).adminListSiteReportsFn();
});
var adminActionSiteReportFn_createServerFn_handler = createServerRpc({
	id: "757b992f9457292bb60ce100642c89d66416601f2d5c9cbfb18d03507b536527",
	name: "adminActionSiteReportFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminActionSiteReportFn.__executeServer(opts));
var adminActionSiteReportFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminActionSiteReportFn_createServerFn_handler, async ({ data }) => {
	return (await import("./site-moderation.server-CPzrMN2C.js")).adminActionSiteReportFn({ data });
});
var adminResolveMonitorHitFn_createServerFn_handler = createServerRpc({
	id: "20a74218f724f9ca91bd575f554ea414792d399b6600c31f0bd9ddbf7565adc0",
	name: "adminResolveMonitorHitFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminResolveMonitorHitFn.__executeServer(opts));
var adminResolveMonitorHitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminResolveMonitorHitFn_createServerFn_handler, async ({ data }) => {
	return (await import("./site-moderation.server-CPzrMN2C.js")).adminResolveMonitorHitFn({ data });
});
//#endregion
export { adminActionSiteReportFn_createServerFn_handler, adminListSiteReportsFn_createServerFn_handler, adminResolveMonitorHitFn_createServerFn_handler, submitSiteReportFn_createServerFn_handler };

//# sourceMappingURL=site-moderation-function-DGdrh2fd.js.map