import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DwxJvq-W.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
//#region src/lib/news/site-controls-function.ts
var siteControlsPublicFn = createServerFn({ method: "GET" }).handler(createSsrRpc("02b8c8c3858cc07223996e247620cbf4940569e99d014d92414f3a1bcb76b087"));
var siteControlsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0b8e879b127bc876ff4c947fbd3bf76da2dd31ea6bd741d80b03310b2c8a0e5d"));
var saveSiteControlsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e8ef1cb463f708771f5fe5d3d62b817cd584fac834135176d6b48e0fe7bf10f2"));
var notifyMaintenanceEmailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("655572204e85c1ffd8ec15ae277908a0705fd3317f98f228d1536f04b412fa3b"));
var assertRegistrationAllowedFn = createServerFn({ method: "GET" }).handler(createSsrRpc("abe6628014565de8e177f797e7437ac38d84046494beb73924c976907e9f3ae5"));
var troubleshootSiteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5938a35f468940fd3d90994566a97da95d34ed97d0963c072169588cf4cf85c6"));
//#endregion
export { siteControlsPublicFn as a, siteControlsAdminFn as i, notifyMaintenanceEmailFn as n, troubleshootSiteFn as o, saveSiteControlsFn as r, assertRegistrationAllowedFn as t };

//# sourceMappingURL=site-controls-function-CuFH6f2P.js.map