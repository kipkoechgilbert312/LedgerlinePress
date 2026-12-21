import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/publisher-finance-function.ts
var unifiedUserDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c38dde15d3cbc2cca0c107433430a70e484d06d6612fc6c3b4a28cf78aceb9db"));
var openSupportTicketFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("48e725b59a9dfd056694f18361013629a7e07a4c6f1d52f70ddba096fc90afc7"));
var executiveCommandCentreFn = createServerFn({ method: "GET" }).handler(createSsrRpc("688b29a99fff5b16e873185e913ac6b9e1ac1881a7e77d92354eb6ee35fb89e0"));
var runPublisherReadinessFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("efd1d07f209685dac261c3f20f05c16661f800046bc7c7de0030e8af809e3ab2"));
var getPublisherReadinessFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ec60c6beecda64e10de3c610a5c6f883d5c49abbfa500d8330bbc15e220a3e7e"));
var setPartnerApplicationStatusFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("fb00edc2322befbb7e8c5ead4a8f81856aaaf03a371d3dc442c5be5fcf72dc1c"));
//#endregion
export { setPartnerApplicationStatusFn as a, runPublisherReadinessFn as i, getPublisherReadinessFn as n, unifiedUserDashboardFn as o, openSupportTicketFn as r, executiveCommandCentreFn as t };

//# sourceMappingURL=publisher-finance-function-qTWAwGJv.js.map