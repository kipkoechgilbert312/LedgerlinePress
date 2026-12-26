import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { n as optionalAuthMiddleware, t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/site-moderation-function.ts?tss-serverfn-split
/** Public: anyone may report. Signed-in reporters are linked to their account. */
var submitSiteReportFn_createServerFn_handler = createServerRpc({
	id: "56a1919c6995285718b3fa72fbad847e0cacae09ab7ce4a6abee634ada87d54e",
	name: "submitSiteReportFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => submitSiteReportFn.__executeServer(opts));
var submitSiteReportFn = createServerFn({ method: "POST" }).middleware([optionalAuthMiddleware]).validator((d) => d).handler(submitSiteReportFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./site-moderation.server-BJHMWK0F.js")).submitSiteReportFn({
		data,
		context
	});
});
var adminListSiteReportsFn_createServerFn_handler = createServerRpc({
	id: "e5c131cb22e54d4ee6bf70a728f3d5bbb39abc1c10284343536330406e4456c3",
	name: "adminListSiteReportsFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminListSiteReportsFn.__executeServer(opts));
var adminListSiteReportsFn = createServerFn({ method: "GET" }).handler(adminListSiteReportsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./site-moderation.server-BJHMWK0F.js")).adminListSiteReportsFn({ context });
});
var adminActionSiteReportFn_createServerFn_handler = createServerRpc({
	id: "757b992f9457292bb60ce100642c89d66416601f2d5c9cbfb18d03507b536527",
	name: "adminActionSiteReportFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminActionSiteReportFn.__executeServer(opts));
var adminActionSiteReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminActionSiteReportFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./site-moderation.server-BJHMWK0F.js")).adminActionSiteReportFn({
		data,
		context
	});
});
var adminResolveMonitorHitFn_createServerFn_handler = createServerRpc({
	id: "20a74218f724f9ca91bd575f554ea414792d399b6600c31f0bd9ddbf7565adc0",
	name: "adminResolveMonitorHitFn",
	filename: "src/lib/news/site-moderation-function.ts"
}, (opts) => adminResolveMonitorHitFn.__executeServer(opts));
var adminResolveMonitorHitFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminResolveMonitorHitFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./site-moderation.server-BJHMWK0F.js")).adminResolveMonitorHitFn({
		data,
		context
	});
});
//#endregion
export { adminActionSiteReportFn_createServerFn_handler, adminListSiteReportsFn_createServerFn_handler, adminResolveMonitorHitFn_createServerFn_handler, submitSiteReportFn_createServerFn_handler };

//# sourceMappingURL=site-moderation-function-7VFXbLY4.js.map