import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/branding-ads-function.ts?tss-serverfn-split
var getPublisherBrandingFn_createServerFn_handler = createServerRpc({
	id: "cc6be9b193362d72af62df243f927dcc70262b9241089b4674fcd170377875d7",
	name: "getPublisherBrandingFn",
	filename: "src/lib/news/branding-ads-function.ts"
}, (opts) => getPublisherBrandingFn.__executeServer(opts));
var getPublisherBrandingFn = createServerFn({ method: "GET" }).handler(getPublisherBrandingFn_createServerFn_handler, async () => {
	return (await import("./branding-ads.server-onNB97aE.js")).getPublisherBrandingFn();
});
var adminSavePublisherBrandingFn_createServerFn_handler = createServerRpc({
	id: "59b3b38d4409bd504adbf02e6f78157bfdbd0d4e1e4cec2b2cef0fe550d485aa",
	name: "adminSavePublisherBrandingFn",
	filename: "src/lib/news/branding-ads-function.ts"
}, (opts) => adminSavePublisherBrandingFn.__executeServer(opts));
var adminSavePublisherBrandingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSavePublisherBrandingFn_createServerFn_handler, async ({ data }) => {
	return (await import("./branding-ads.server-onNB97aE.js")).adminSavePublisherBrandingFn({ data });
});
var getPageAdSettingsFn_createServerFn_handler = createServerRpc({
	id: "aa1620da12e3785caf5c3d410683239052d9e2feca265d744fb9dcf5391391b8",
	name: "getPageAdSettingsFn",
	filename: "src/lib/news/branding-ads-function.ts"
}, (opts) => getPageAdSettingsFn.__executeServer(opts));
var getPageAdSettingsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getPageAdSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./branding-ads.server-onNB97aE.js")).getPageAdSettingsFn({ data });
});
var adminSetPageAdsFn_createServerFn_handler = createServerRpc({
	id: "2661247d78f3b31ec3dc167fe9555b35e09a631b3a63db0868a3f17e4d6fe1b1",
	name: "adminSetPageAdsFn",
	filename: "src/lib/news/branding-ads-function.ts"
}, (opts) => adminSetPageAdsFn.__executeServer(opts));
var adminSetPageAdsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetPageAdsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./branding-ads.server-onNB97aE.js")).adminSetPageAdsFn({ data });
});
var adminListPageAdsFn_createServerFn_handler = createServerRpc({
	id: "f45137b76ada9f44b4f11b1e490e937ad2ae3bd91a54096bc3c59bee4dc7f569",
	name: "adminListPageAdsFn",
	filename: "src/lib/news/branding-ads-function.ts"
}, (opts) => adminListPageAdsFn.__executeServer(opts));
var adminListPageAdsFn = createServerFn({ method: "GET" }).handler(adminListPageAdsFn_createServerFn_handler, async () => {
	return (await import("./branding-ads.server-onNB97aE.js")).adminListPageAdsFn();
});
//#endregion
export { adminListPageAdsFn_createServerFn_handler, adminSavePublisherBrandingFn_createServerFn_handler, adminSetPageAdsFn_createServerFn_handler, getPageAdSettingsFn_createServerFn_handler, getPublisherBrandingFn_createServerFn_handler };

//# sourceMappingURL=branding-ads-function-DgcezK3F.js.map