import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/franchise.ts
/** Runs a query, creating and seeding the franchise tables on first use. */
var franchiseHomeFn = createServerFn({ method: "POST" }).handler(createSsrRpc("224fd5d89983fe0f791eb53bdebb3cfe0bf7f3fbf42746560cadc9aaf1527ae4"));
var franchisePageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("2adc04fda4e40ae228c0d6f9bc4af55055d7ab5ff308b13bd2c727ededa40c12"));
var franchiseDeskFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("32c7e0e53bfb4646ad6b60d1ad04fc188413fc3abe4e9673636bbbb735cdd1f5"));
var franchiseSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a041d9c7b2e6f6bfa6ae069a9f15f99335ff556c9d06a5bf9e00652d73d8e335"));
var franchiseStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("51dba009cb716dd2245d0c495ff23c39b6d564fcd07d6b362d597dc75852a566"));
var franchiseReviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d48c736347209a18a50c0fa8476928a240c52f2d70e13fc982674ca762efbfe0"));
var franchiseArchiveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f5c059a73bd739dfa4b7625e39c144eaf1cb0be1001c7564660a490179f95b0a"));
createServerFn({ method: "POST" }).handler(createSsrRpc("dd0bfc7738d85c646b840b3ba24f4b5a0e1295c9ef5de2097abd08b94d2d9e56"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("414a41ef51ee8c40e682326e9e1cbc681e1233a70923edb5237e4001aa4306f9"));
var debateSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("05560b47c6f779b1bd1a09e8c1476396e58155de0ebb824cdf2ba8b2124a1e1a"));
/** Normal and franchise rewards side by side. Unset franchise rates are double the normal rate. */
var franchiseRatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("e14fadb3222b7394caffd797dc3dd5bafed928f8fc918faf17093b794111d201"));
var franchiseRatesSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7f2c2ec336ac28318775d3ba88c276f035c4ee812869959c7a3e0d54551b3f22"));
/** Every active franchise, for the "View all franchises" page. Public and not personalised. */
var listAllFranchisesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("528f951f1c9800161e2e3015ab28de551c51ca134b0125af994baafb2d46d36a"));
//#endregion
export { franchisePageFn as a, franchiseReviewFn as c, listAllFranchisesFn as d, franchiseHomeFn as i, franchiseSaveFn as l, franchiseArchiveFn as n, franchiseRatesFn as o, franchiseDeskFn as r, franchiseRatesSaveFn as s, debateSaveFn as t, franchiseStoryFn as u };

//# sourceMappingURL=franchise-43OPKQ78.js.map