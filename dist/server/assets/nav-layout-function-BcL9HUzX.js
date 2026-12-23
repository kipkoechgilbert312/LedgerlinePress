import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/nav-layout-function.ts?tss-serverfn-split
var getChromeSettingsFn_createServerFn_handler = createServerRpc({
	id: "86c9fadc185bbf329be3c198c1be2cf064f363af11ca0e021f1c1478d00c54ea",
	name: "getChromeSettingsFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => getChromeSettingsFn.__executeServer(opts));
var getChromeSettingsFn = createServerFn({ method: "GET" }).handler(getChromeSettingsFn_createServerFn_handler, async () => {
	return (await import("./nav-layout.server-Bs60FO29.js")).getChromeSettingsFn();
});
var listPublicNavFn_createServerFn_handler = createServerRpc({
	id: "263ae554d97ddb1357219046d8362a71e58350bf01876ce85c2d18a3380e6e46",
	name: "listPublicNavFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => listPublicNavFn.__executeServer(opts));
var listPublicNavFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listPublicNavFn_createServerFn_handler, async ({ data }) => {
	return (await import("./nav-layout.server-Bs60FO29.js")).listPublicNavFn({ data });
});
var adminSaveChromeSettingsFn_createServerFn_handler = createServerRpc({
	id: "e08ffccbd95e605377f8c2f6b7d395db10c3cdafa26b1231606bb329c486caf8",
	name: "adminSaveChromeSettingsFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => adminSaveChromeSettingsFn.__executeServer(opts));
var adminSaveChromeSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveChromeSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./nav-layout.server-Bs60FO29.js")).adminSaveChromeSettingsFn({ data });
});
var adminListAllNavLinksFn_createServerFn_handler = createServerRpc({
	id: "86d2ab9ca9af1a9bb028696966e0f02ca7a2c27c51bcb88c9d0cd63a4a43e243",
	name: "adminListAllNavLinksFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => adminListAllNavLinksFn.__executeServer(opts));
var adminListAllNavLinksFn = createServerFn({ method: "GET" }).handler(adminListAllNavLinksFn_createServerFn_handler, async () => {
	return (await import("./nav-layout.server-Bs60FO29.js")).adminListAllNavLinksFn();
});
var adminSaveNavLinkFn_createServerFn_handler = createServerRpc({
	id: "d9c165a5f6e4a7daa4a0188c5c2ae63b67917da996f60ee250f47e563a61cc2d",
	name: "adminSaveNavLinkFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => adminSaveNavLinkFn.__executeServer(opts));
var adminSaveNavLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveNavLinkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./nav-layout.server-Bs60FO29.js")).adminSaveNavLinkFn({ data });
});
var adminDeleteNavLinkFn_createServerFn_handler = createServerRpc({
	id: "60184684b2bfb199a57295842fc599b3e742c52f05373292f0342f55f83ebea4",
	name: "adminDeleteNavLinkFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => adminDeleteNavLinkFn.__executeServer(opts));
var adminDeleteNavLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminDeleteNavLinkFn_createServerFn_handler, async ({ data }) => {
	return (await import("./nav-layout.server-Bs60FO29.js")).adminDeleteNavLinkFn({ data });
});
var adminReorderNavLinksFn_createServerFn_handler = createServerRpc({
	id: "5eea4ab4ae52e5dcd0343b9e869051cca30f433c9a068ca9ed5d6a63f7b02ed0",
	name: "adminReorderNavLinksFn",
	filename: "src/lib/news/nav-layout-function.ts"
}, (opts) => adminReorderNavLinksFn.__executeServer(opts));
var adminReorderNavLinksFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminReorderNavLinksFn_createServerFn_handler, async ({ data }) => {
	return (await import("./nav-layout.server-Bs60FO29.js")).adminReorderNavLinksFn({ data });
});
//#endregion
export { adminDeleteNavLinkFn_createServerFn_handler, adminListAllNavLinksFn_createServerFn_handler, adminReorderNavLinksFn_createServerFn_handler, adminSaveChromeSettingsFn_createServerFn_handler, adminSaveNavLinkFn_createServerFn_handler, getChromeSettingsFn_createServerFn_handler, listPublicNavFn_createServerFn_handler };

//# sourceMappingURL=nav-layout-function-BcL9HUzX.js.map