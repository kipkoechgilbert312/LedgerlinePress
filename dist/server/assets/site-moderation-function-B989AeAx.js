import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { n as optionalAuthMiddleware, t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/site-moderation-function.ts
/** Public: anyone may report. Signed-in reporters are linked to their account. */
var submitSiteReportFn = createServerFn({ method: "POST" }).middleware([optionalAuthMiddleware]).validator((d) => d).handler(createSsrRpc("56a1919c6995285718b3fa72fbad847e0cacae09ab7ce4a6abee634ada87d54e"));
createServerFn({ method: "GET" }).handler(createSsrRpc("e5c131cb22e54d4ee6bf70a728f3d5bbb39abc1c10284343536330406e4456c3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("757b992f9457292bb60ce100642c89d66416601f2d5c9cbfb18d03507b536527"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("20a74218f724f9ca91bd575f554ea414792d399b6600c31f0bd9ddbf7565adc0"));
//#endregion
export { submitSiteReportFn as t };

//# sourceMappingURL=site-moderation-function-B989AeAx.js.map