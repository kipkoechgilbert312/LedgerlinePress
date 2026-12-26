import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
//#region src/lib/news/nav-layout-function.ts
var getChromeSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("86c9fadc185bbf329be3c198c1be2cf064f363af11ca0e021f1c1478d00c54ea"));
var listPublicNavFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("263ae554d97ddb1357219046d8362a71e58350bf01876ce85c2d18a3380e6e46"));
var adminSaveChromeSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e08ffccbd95e605377f8c2f6b7d395db10c3cdafa26b1231606bb329c486caf8"));
var adminListAllNavLinksFn = createServerFn({ method: "GET" }).handler(createSsrRpc("86d2ab9ca9af1a9bb028696966e0f02ca7a2c27c51bcb88c9d0cd63a4a43e243"));
var adminSaveNavLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d9c165a5f6e4a7daa4a0188c5c2ae63b67917da996f60ee250f47e563a61cc2d"));
var adminDeleteNavLinkFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("60184684b2bfb199a57295842fc599b3e742c52f05373292f0342f55f83ebea4"));
var adminReorderNavLinksFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5eea4ab4ae52e5dcd0343b9e869051cca30f433c9a068ca9ed5d6a63f7b02ed0"));
//#endregion
export { adminSaveNavLinkFn as a, adminSaveChromeSettingsFn as i, adminListAllNavLinksFn as n, getChromeSettingsFn as o, adminReorderNavLinksFn as r, listPublicNavFn as s, adminDeleteNavLinkFn as t };

//# sourceMappingURL=nav-layout-function-D8e8fwqM.js.map