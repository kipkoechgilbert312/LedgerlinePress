import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/site-controls-function.ts?tss-serverfn-split
var server = () => import("./site-controls.server-o8PwJptJ.js");
var siteControlsPublicFn_createServerFn_handler = createServerRpc({
	id: "02b8c8c3858cc07223996e247620cbf4940569e99d014d92414f3a1bcb76b087",
	name: "siteControlsPublicFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => siteControlsPublicFn.__executeServer(opts));
var siteControlsPublicFn = createServerFn({ method: "GET" }).handler(siteControlsPublicFn_createServerFn_handler, async () => (await server()).siteControlsPublicFn());
var siteControlsAdminFn_createServerFn_handler = createServerRpc({
	id: "0b8e879b127bc876ff4c947fbd3bf76da2dd31ea6bd741d80b03310b2c8a0e5d",
	name: "siteControlsAdminFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => siteControlsAdminFn.__executeServer(opts));
var siteControlsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(siteControlsAdminFn_createServerFn_handler, async () => (await server()).siteControlsAdminFn());
var saveSiteControlsFn_createServerFn_handler = createServerRpc({
	id: "e8ef1cb463f708771f5fe5d3d62b817cd584fac834135176d6b48e0fe7bf10f2",
	name: "saveSiteControlsFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => saveSiteControlsFn.__executeServer(opts));
var saveSiteControlsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveSiteControlsFn_createServerFn_handler, async ({ data }) => (await server()).saveSiteControlsFn({ data }));
var notifyMaintenanceEmailFn_createServerFn_handler = createServerRpc({
	id: "655572204e85c1ffd8ec15ae277908a0705fd3317f98f228d1536f04b412fa3b",
	name: "notifyMaintenanceEmailFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => notifyMaintenanceEmailFn.__executeServer(opts));
var notifyMaintenanceEmailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(notifyMaintenanceEmailFn_createServerFn_handler, async () => (await server()).notifyMaintenanceEmailFn());
var assertRegistrationAllowedFn_createServerFn_handler = createServerRpc({
	id: "abe6628014565de8e177f797e7437ac38d84046494beb73924c976907e9f3ae5",
	name: "assertRegistrationAllowedFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => assertRegistrationAllowedFn.__executeServer(opts));
var assertRegistrationAllowedFn = createServerFn({ method: "GET" }).handler(assertRegistrationAllowedFn_createServerFn_handler, async () => (await server()).assertRegistrationAllowedFn());
var troubleshootSiteFn_createServerFn_handler = createServerRpc({
	id: "5938a35f468940fd3d90994566a97da95d34ed97d0963c072169588cf4cf85c6",
	name: "troubleshootSiteFn",
	filename: "src/lib/news/site-controls-function.ts"
}, (opts) => troubleshootSiteFn.__executeServer(opts));
var troubleshootSiteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(troubleshootSiteFn_createServerFn_handler, async ({ data }) => (await server()).troubleshootSiteFn({ data }));
//#endregion
export { assertRegistrationAllowedFn_createServerFn_handler, notifyMaintenanceEmailFn_createServerFn_handler, saveSiteControlsFn_createServerFn_handler, siteControlsAdminFn_createServerFn_handler, siteControlsPublicFn_createServerFn_handler, troubleshootSiteFn_createServerFn_handler };

//# sourceMappingURL=site-controls-function-B2UslLOH.js.map