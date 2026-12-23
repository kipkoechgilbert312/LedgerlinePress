import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/branding-ads.server.ts
/**
* Publisher byline branding + per-page ad enable/disable.
*/
var getPublisherBrandingFn = createServerFn({ method: "GET" }).handler(createSsrRpc("8ca5905a45a2f9b671fd051b0323dfed3fe26078627256d34af774c8f8af34c4"));
var adminSavePublisherBrandingFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d4d80fb477692c640a697b96740d588a671350d1205f13c352aa46372ea238c2"));
var getPageAdSettingsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("eb3ea195997bd9c7c1a30a819e10e0cab61b11eb32317e6b31d0fd329020d157"));
var adminSetPageAdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("de7df9ce5fac05380d9cd69c4d2ed93497c0e130e8916323cc881c3d7983b315"));
var adminListPageAdsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e34153245f0d2e7813d54aa4235ba0fc7233f77f05be63c522bbcfe8a6a2fbec"));
//#endregion
export { adminListPageAdsFn, adminSavePublisherBrandingFn, adminSetPageAdsFn, getPageAdSettingsFn, getPublisherBrandingFn };

//# sourceMappingURL=branding-ads.server-C3FF4WYs.js.map