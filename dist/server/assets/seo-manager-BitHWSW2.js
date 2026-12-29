import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/seo-manager.ts
var resolveSlugRedirectFn = createServerFn({ method: "GET" }).validator((slug) => String(slug).slice(0, 200)).handler(createSsrRpc("3892c76d92f8f2d4de9c2970c42e8c47621dd67f8f90ebbeecb7a710b71e04a8"));
var recordReferralFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("132fbd39b196e8adaaa1200023360059487d3d23b819214138d8d7896048e78c"));
var seoManagerListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((search) => String(search || "").slice(0, 100)).handler(createSsrRpc("33864b7fd15f5740def6af1d78b28352712c9e7f4dbd0619657a2791d71cd001"));
var seoManagerSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e12c4a04876d686d9a948613d98d497a5b7c64b17fedc5a112aa0e7c0d88af6d"));
var seoBrokenLinksFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("17b7ed7ea9dc241d9d0a02a66879940beafe52031730108061e579cdfe17b512"));
/** Returns "" if reachable, otherwise why not. Every redirect hop is re-checked (SSRF guard). */
var seoExternalLinksFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((offset) => Math.max(0, Math.floor(Number(offset) || 0))).handler(createSsrRpc("b5a9437378a9d128ae45748204a4a40d99f39caa342e5272b077a34011942511"));
var seoRulesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("f464d3903e7ebf0a70b7acb17296c0be78a0b7dc3f97120a582870a8a865e393"));
var seoPlanFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("966c9f8c5a8027495afc66aa0553028a002879221c6fa04232f1fc68463f7691"));
var seoRuleSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3778816f4d4ad709f1522ca22e45bac33051d07251fda0d206e434d0e90512b8"));
var seoPlanSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b7b8344cb809f6a1c5ce01b60ebf253e5c1153da46ac8f51be011112567bfeda"));
//#endregion
export { seoManagerListFn as a, seoPlanSaveFn as c, seoExternalLinksFn as i, seoRuleSaveFn as l, resolveSlugRedirectFn as n, seoManagerSaveFn as o, seoBrokenLinksFn as r, seoPlanFn as s, recordReferralFn as t, seoRulesFn as u };

//# sourceMappingURL=seo-manager-BitHWSW2.js.map