import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/ads-all-pages.server.ts
/**
* Admin: enable ads on all pages, pick which ad/partner shows, add partners.
*/
var adminGetSiteAdsPolicyFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("9a943a4419338d19daf27aa3fb6d4359361d3983a3bfde83eb1a8717c6dd18b4"));
var adminSetSiteAdsPolicyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("65f5f59f095f4397cc912815f879a4a828ea2f201499535ed21a772c163856db"));
/** Select which partner/ad shows on a page */
var adminSetPageAdSelectionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("62f05e9211594d006d7147438b35f808aa1df5d84d6fc485de176a2bf18cb56d"));
/** Add a new custom ad partner */
var adminAddAdPartnerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5739d2ad3d141b6d1607f6cdc97c70740af37f0c65d6797e8bd5b49bc6308946"));
/**
* Public: resolve whether a page should show ads and which network to use.
*/
var resolvePageAdFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("bbd6b15d06b9f4928487d831fabf341cad676346ed9b5ba6f438c3327359fb5c"));
//#endregion
export { adminAddAdPartnerFn, adminGetSiteAdsPolicyFn, adminSetPageAdSelectionFn, adminSetSiteAdsPolicyFn, resolvePageAdFn };

//# sourceMappingURL=ads-all-pages.server-DaOwMTix.js.map