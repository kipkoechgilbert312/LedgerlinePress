import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-B69DiLGW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/live-admin-earn-function.ts?tss-serverfn-split
var adminGetLiveRulesFn_createServerFn_handler = createServerRpc({
	id: "40f03d0042ba1b3539f3ac990dc1b80632437bf1640b92febb374d6cbcbb56d2",
	name: "adminGetLiveRulesFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => adminGetLiveRulesFn.__executeServer(opts));
var adminGetLiveRulesFn = createServerFn({ method: "GET" }).handler(adminGetLiveRulesFn_createServerFn_handler, async ({ context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).adminGetLiveRulesFn({ context });
});
var adminSetLiveRulesFn_createServerFn_handler = createServerRpc({
	id: "58d360bbb9c2ba9254d05d8f8d142cb6646d75aac3bd39c61259bebf1699d50e",
	name: "adminSetLiveRulesFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => adminSetLiveRulesFn.__executeServer(opts));
var adminSetLiveRulesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSetLiveRulesFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).adminSetLiveRulesFn({
		data,
		context
	});
});
var adminBanLiveHostFn_createServerFn_handler = createServerRpc({
	id: "7e54c1cb1351361fc7380013e98a410cc48574907c1e902489cc1d4fe125357f",
	name: "adminBanLiveHostFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => adminBanLiveHostFn.__executeServer(opts));
var adminBanLiveHostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminBanLiveHostFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).adminBanLiveHostFn({
		data,
		context
	});
});
var adminListLiveBannedFn_createServerFn_handler = createServerRpc({
	id: "ebaf4dd165f2277979d5d492dc8ca21bf78cccd2160b8e6d9b33022b8e0a3ad5",
	name: "adminListLiveBannedFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => adminListLiveBannedFn.__executeServer(opts));
var adminListLiveBannedFn = createServerFn({ method: "GET" }).handler(adminListLiveBannedFn_createServerFn_handler, async ({ context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).adminListLiveBannedFn({ context });
});
var earnViewerLivePointsFn_createServerFn_handler = createServerRpc({
	id: "0718b5ca562bf7161b5b2dbe2562070b78c22a4d63ef719e3f68cd9dbba32c6c",
	name: "earnViewerLivePointsFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => earnViewerLivePointsFn.__executeServer(opts));
var earnViewerLivePointsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(earnViewerLivePointsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).earnViewerLivePointsFn({
		data,
		context
	});
});
var redeemLivePointsFn_createServerFn_handler = createServerRpc({
	id: "54823ac88d9903df45d853739b799f3a3f6614dafb9229dad83dbccfa534a041",
	name: "redeemLivePointsFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => redeemLivePointsFn.__executeServer(opts));
var redeemLivePointsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d = {}) => d).handler(redeemLivePointsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).redeemLivePointsFn({
		data,
		context
	});
});
var getLivePointsWalletFn_createServerFn_handler = createServerRpc({
	id: "427361b18829d919b413dd0140061f353bb5806954f49904dc65726d74bf6aef",
	name: "getLivePointsWalletFn",
	filename: "src/lib/news/live-admin-earn-function.ts"
}, (opts) => getLivePointsWalletFn.__executeServer(opts));
var getLivePointsWalletFn = createServerFn({ method: "GET" }).handler(getLivePointsWalletFn_createServerFn_handler, async ({ context }) => {
	return (await import("./live-admin-earn.server-NAprWNgC.js")).getLivePointsWalletFn({ context });
});
//#endregion
export { adminBanLiveHostFn_createServerFn_handler, adminGetLiveRulesFn_createServerFn_handler, adminListLiveBannedFn_createServerFn_handler, adminSetLiveRulesFn_createServerFn_handler, earnViewerLivePointsFn_createServerFn_handler, getLivePointsWalletFn_createServerFn_handler, redeemLivePointsFn_createServerFn_handler };

//# sourceMappingURL=live-admin-earn-function-DaA6u8pp.js.map