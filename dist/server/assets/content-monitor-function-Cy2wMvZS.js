import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/content-monitor-function.ts?tss-serverfn-split
var server = () => import("./content-monitor.server-BMiq_UVa.js");
var recordContentEngagementFn_createServerFn_handler = createServerRpc({
	id: "b2500a199a2ffa60361ff843cc5b926e4895550ba72c775c08488001fcd9badd",
	name: "recordContentEngagementFn",
	filename: "src/lib/news/content-monitor-function.ts"
}, (opts) => recordContentEngagementFn.__executeServer(opts));
var recordContentEngagementFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordContentEngagementFn_createServerFn_handler, async ({ data }) => (await server()).recordContentEngagementFn(data));
var myContentMonitorFn_createServerFn_handler = createServerRpc({
	id: "119fe15abdd40162f0d9f1ffc62e059e08a04e70965686c4feb4ecf7858ed91c",
	name: "myContentMonitorFn",
	filename: "src/lib/news/content-monitor-function.ts"
}, (opts) => myContentMonitorFn.__executeServer(opts));
var myContentMonitorFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(myContentMonitorFn_createServerFn_handler, async ({ data, context }) => (await server()).myContentMonitorFn(context.userId, data));
var myDashboardAnalyticsFn_createServerFn_handler = createServerRpc({
	id: "8a8e8f79699ba7f3e8e60e1b14dbff2159ed096a45de0efc6c265a0d88333a3e",
	name: "myDashboardAnalyticsFn",
	filename: "src/lib/news/content-monitor-function.ts"
}, (opts) => myDashboardAnalyticsFn.__executeServer(opts));
var myDashboardAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(myDashboardAnalyticsFn_createServerFn_handler, async ({ data, context }) => (await server()).myDashboardAnalyticsFn(context.userId, data));
//#endregion
export { myContentMonitorFn_createServerFn_handler, myDashboardAnalyticsFn_createServerFn_handler, recordContentEngagementFn_createServerFn_handler };

//# sourceMappingURL=content-monitor-function-Cy2wMvZS.js.map