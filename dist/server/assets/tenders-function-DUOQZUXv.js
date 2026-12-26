import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/tenders-function.ts?tss-serverfn-split
var tenderSettingsFn_createServerFn_handler = createServerRpc({
	id: "a87be20e8b598a6b7ce91041a0fea1e18259bf54a5a6d16a960360cb0b3bb2a8",
	name: "tenderSettingsFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => tenderSettingsFn.__executeServer(opts));
var tenderSettingsFn = createServerFn({ method: "GET" }).handler(tenderSettingsFn_createServerFn_handler, async () => {
	return (await import("./tenders.server-B62gQnM_.js")).tenderSettingsFn();
});
var listTenderPlansFn_createServerFn_handler = createServerRpc({
	id: "2e615844e29e2e8de9efcfd71a097e3e47045f0024753cbb4e411f4da462d32a",
	name: "listTenderPlansFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => listTenderPlansFn.__executeServer(opts));
var listTenderPlansFn = createServerFn({ method: "GET" }).handler(listTenderPlansFn_createServerFn_handler, async () => {
	return (await import("./tenders.server-B62gQnM_.js")).listTenderPlansFn();
});
var listTendersFn_createServerFn_handler = createServerRpc({
	id: "d38ec39028416a494f17609ecd5eabba5eb7a94fedfc510dca2fbd74aaa6f400",
	name: "listTendersFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => listTendersFn.__executeServer(opts));
var listTendersFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listTendersFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).listTendersFn({ data });
});
var getTenderFn_createServerFn_handler = createServerRpc({
	id: "444b6783c8cf48fce13d3bd4c57b846619288ef45db17c06cd1cf815f3c75cfd",
	name: "getTenderFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => getTenderFn.__executeServer(opts));
var getTenderFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getTenderFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).getTenderFn({ data });
});
var createTenderFn_createServerFn_handler = createServerRpc({
	id: "860f04de0576148b7a8a06c5aa19fa2c64a7cf48eb691313a7390da6cba43dd9",
	name: "createTenderFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => createTenderFn.__executeServer(opts));
var createTenderFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createTenderFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).createTenderFn({ data });
});
var subscribeTenderPlanFn_createServerFn_handler = createServerRpc({
	id: "3610dd546e41b1c27fcc316ce91c2941971102fa6cad3069bd28909e1a023b75",
	name: "subscribeTenderPlanFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => subscribeTenderPlanFn.__executeServer(opts));
var subscribeTenderPlanFn = createServerFn({ method: "POST" }).validator((data) => data).handler(subscribeTenderPlanFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).subscribeTenderPlanFn({ data });
});
var confirmTenderSubscriptionFn_createServerFn_handler = createServerRpc({
	id: "0a26f07842f4652e611638294093214c5fa6b5f8cf9a85f3eb7ea6744e70ee43",
	name: "confirmTenderSubscriptionFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => confirmTenderSubscriptionFn.__executeServer(opts));
var confirmTenderSubscriptionFn = createServerFn({ method: "POST" }).validator((data) => data).handler(confirmTenderSubscriptionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).confirmTenderSubscriptionFn({ data });
});
var submitTenderBidFn_createServerFn_handler = createServerRpc({
	id: "d4f116da31f350dc63787542ba430b8ff093a03cc8368b533bd32ed1251ca6b6",
	name: "submitTenderBidFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => submitTenderBidFn.__executeServer(opts));
var submitTenderBidFn = createServerFn({ method: "POST" }).validator((data) => data).handler(submitTenderBidFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).submitTenderBidFn({ data });
});
var myTenderAccountFn_createServerFn_handler = createServerRpc({
	id: "14732767ad6e41e7d69b7906e51e9be9aed8a6d66ae16cfa059008bebb4777b6",
	name: "myTenderAccountFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => myTenderAccountFn.__executeServer(opts));
var myTenderAccountFn = createServerFn({ method: "GET" }).handler(myTenderAccountFn_createServerFn_handler, async () => {
	return (await import("./tenders.server-B62gQnM_.js")).myTenderAccountFn();
});
var adminSetTenderSettingsFn_createServerFn_handler = createServerRpc({
	id: "cbe2ccc4b72562b1edd38d13b2a510e6d05b2eb22dd5e34a64175586bd4a9a8f",
	name: "adminSetTenderSettingsFn",
	filename: "src/lib/news/tenders-function.ts"
}, (opts) => adminSetTenderSettingsFn.__executeServer(opts));
var adminSetTenderSettingsFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetTenderSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./tenders.server-B62gQnM_.js")).adminSetTenderSettingsFn({ data });
});
//#endregion
export { adminSetTenderSettingsFn_createServerFn_handler, confirmTenderSubscriptionFn_createServerFn_handler, createTenderFn_createServerFn_handler, getTenderFn_createServerFn_handler, listTenderPlansFn_createServerFn_handler, listTendersFn_createServerFn_handler, myTenderAccountFn_createServerFn_handler, submitTenderBidFn_createServerFn_handler, subscribeTenderPlanFn_createServerFn_handler, tenderSettingsFn_createServerFn_handler };

//# sourceMappingURL=tenders-function-DUOQZUXv.js.map