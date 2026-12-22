import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/admin-earnings-ads-function.ts?tss-serverfn-split
var adminGetEarningsAdsFn_createServerFn_handler = createServerRpc({
	id: "88e91e3c31862c162ffd97e8e8116dfc499a000c967d5e8528cc62487c4f4569",
	name: "adminGetEarningsAdsFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => adminGetEarningsAdsFn.__executeServer(opts));
var adminGetEarningsAdsFn = createServerFn({ method: "GET" }).handler(adminGetEarningsAdsFn_createServerFn_handler, async () => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).adminGetEarningsAdsFn();
});
var adminSetEarningsAdsFn_createServerFn_handler = createServerRpc({
	id: "2f97a836715d51d6eaf3383d14e020dbfb510048dc29cc4ad8d85d545ce7c22d",
	name: "adminSetEarningsAdsFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => adminSetEarningsAdsFn.__executeServer(opts));
var adminSetEarningsAdsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetEarningsAdsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).adminSetEarningsAdsFn({ data });
});
var adminSetUserEarningsFn_createServerFn_handler = createServerRpc({
	id: "15037f42213f87342d24be3d26901d0ef1667f83710b1858775820b5e5682f20",
	name: "adminSetUserEarningsFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => adminSetUserEarningsFn.__executeServer(opts));
var adminSetUserEarningsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetUserEarningsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).adminSetUserEarningsFn({ data });
});
var getMyPaymentProfileFn_createServerFn_handler = createServerRpc({
	id: "5dbd756284a7210ea9fa86f78f5e4f89db862e8e9c7c153953f198e2f8a243f5",
	name: "getMyPaymentProfileFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => getMyPaymentProfileFn.__executeServer(opts));
var getMyPaymentProfileFn = createServerFn({ method: "GET" }).handler(getMyPaymentProfileFn_createServerFn_handler, async () => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).getMyPaymentProfileFn();
});
var saveMyPaymentProfileFn_createServerFn_handler = createServerRpc({
	id: "eafbdf1d07511f5091bcdcabec057cd91ea0d62996bde6ef8bdaa77ced6a3055",
	name: "saveMyPaymentProfileFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => saveMyPaymentProfileFn.__executeServer(opts));
var saveMyPaymentProfileFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveMyPaymentProfileFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).saveMyPaymentProfileFn({ data });
});
var requestWithdrawFn_createServerFn_handler = createServerRpc({
	id: "4249e5fb24cdaa14d2122d012b3adda7782f845948026bba8ce9e022853db640",
	name: "requestWithdrawFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => requestWithdrawFn.__executeServer(opts));
var requestWithdrawFn = createServerFn({ method: "POST" }).validator((d) => d).handler(requestWithdrawFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).requestWithdrawFn({ data });
});
var adminListWithdrawRequestsFn_createServerFn_handler = createServerRpc({
	id: "4315475091eff5fee606b10360b1dfd8b6890abd7a783c1eb2841bb4849f6218",
	name: "adminListWithdrawRequestsFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => adminListWithdrawRequestsFn.__executeServer(opts));
var adminListWithdrawRequestsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(adminListWithdrawRequestsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).adminListWithdrawRequestsFn({ data });
});
var adminProcessWithdrawFn_createServerFn_handler = createServerRpc({
	id: "91a0f161bc69651db2a1f37deb69cdf78126344553c97ca989a490e89089714c",
	name: "adminProcessWithdrawFn",
	filename: "src/lib/news/admin-earnings-ads-function.ts"
}, (opts) => adminProcessWithdrawFn.__executeServer(opts));
var adminProcessWithdrawFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminProcessWithdrawFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-earnings-ads.server-CyXImBUl.js").then((n) => n.o)).adminProcessWithdrawFn({ data });
});
//#endregion
export { adminGetEarningsAdsFn_createServerFn_handler, adminListWithdrawRequestsFn_createServerFn_handler, adminProcessWithdrawFn_createServerFn_handler, adminSetEarningsAdsFn_createServerFn_handler, adminSetUserEarningsFn_createServerFn_handler, getMyPaymentProfileFn_createServerFn_handler, requestWithdrawFn_createServerFn_handler, saveMyPaymentProfileFn_createServerFn_handler };

//# sourceMappingURL=admin-earnings-ads-function-DPTJ344H.js.map