import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/ads-all-pages-function.ts?tss-serverfn-split
var adminGetSiteAdsPolicyFn_createServerFn_handler = createServerRpc({
	id: "7b2ee2de4eba0877f7b41e3a2d452cf096372f2612f954e2879e008aaa92c51a",
	name: "adminGetSiteAdsPolicyFn",
	filename: "src/lib/news/ads-all-pages-function.ts"
}, (opts) => adminGetSiteAdsPolicyFn.__executeServer(opts));
var adminGetSiteAdsPolicyFn = createServerFn({ method: "GET" }).handler(adminGetSiteAdsPolicyFn_createServerFn_handler, async () => {
	return (await import("./ads-all-pages.server-D671lDp6.js")).adminGetSiteAdsPolicyFn();
});
var adminSetSiteAdsPolicyFn_createServerFn_handler = createServerRpc({
	id: "868cf385a45e3ab75299f1511e6eb6edd188c3a31ae4c6241543a8b7a4303704",
	name: "adminSetSiteAdsPolicyFn",
	filename: "src/lib/news/ads-all-pages-function.ts"
}, (opts) => adminSetSiteAdsPolicyFn.__executeServer(opts));
var adminSetSiteAdsPolicyFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetSiteAdsPolicyFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ads-all-pages.server-D671lDp6.js")).adminSetSiteAdsPolicyFn({ data });
});
var adminSetPageAdSelectionFn_createServerFn_handler = createServerRpc({
	id: "9e940a74ff42a301d820547d530c982225649afa1410f0e1e3f7704cffe5b332",
	name: "adminSetPageAdSelectionFn",
	filename: "src/lib/news/ads-all-pages-function.ts"
}, (opts) => adminSetPageAdSelectionFn.__executeServer(opts));
var adminSetPageAdSelectionFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetPageAdSelectionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ads-all-pages.server-D671lDp6.js")).adminSetPageAdSelectionFn({ data });
});
var adminAddAdPartnerFn_createServerFn_handler = createServerRpc({
	id: "dea37f59bb41e2314edcf9e9a58bf5656d1a2dfe9a0df774045b313bf4325cba",
	name: "adminAddAdPartnerFn",
	filename: "src/lib/news/ads-all-pages-function.ts"
}, (opts) => adminAddAdPartnerFn.__executeServer(opts));
var adminAddAdPartnerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminAddAdPartnerFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ads-all-pages.server-D671lDp6.js")).adminAddAdPartnerFn({ data });
});
var resolvePageAdFn_createServerFn_handler = createServerRpc({
	id: "1aa6c3a5b27c9431e75a973648374f1cfe0054bbe2db98f6b10c4c9895eeed60",
	name: "resolvePageAdFn",
	filename: "src/lib/news/ads-all-pages-function.ts"
}, (opts) => resolvePageAdFn.__executeServer(opts));
var resolvePageAdFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(resolvePageAdFn_createServerFn_handler, async ({ data }) => {
	return (await import("./ads-all-pages.server-D671lDp6.js")).resolvePageAdFn({ data });
});
//#endregion
export { adminAddAdPartnerFn_createServerFn_handler, adminGetSiteAdsPolicyFn_createServerFn_handler, adminSetPageAdSelectionFn_createServerFn_handler, adminSetSiteAdsPolicyFn_createServerFn_handler, resolvePageAdFn_createServerFn_handler };

//# sourceMappingURL=ads-all-pages-function-Yir6yY84.js.map