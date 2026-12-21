import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/content-monitor-function.ts
var recordContentEngagementFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b2500a199a2ffa60361ff843cc5b926e4895550ba72c775c08488001fcd9badd"));
var myContentMonitorFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("119fe15abdd40162f0d9f1ffc62e059e08a04e70965686c4feb4ecf7858ed91c"));
var myDashboardAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("8a8e8f79699ba7f3e8e60e1b14dbff2159ed096a45de0efc6c265a0d88333a3e"));
//#endregion
export { myDashboardAnalyticsFn as n, recordContentEngagementFn as r, myContentMonitorFn as t };

//# sourceMappingURL=content-monitor-function-C4CfzudE.js.map