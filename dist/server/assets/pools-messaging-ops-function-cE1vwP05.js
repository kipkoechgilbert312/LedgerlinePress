import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/pools-messaging-ops-function.ts?tss-serverfn-split
var getSiteAuthGatesFn_createServerFn_handler = createServerRpc({
	id: "a07ef6ec390d8a62056a16ea74d4062003445401e9ae64f868e14dccf1265781",
	name: "getSiteAuthGatesFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => getSiteAuthGatesFn.__executeServer(opts));
var getSiteAuthGatesFn = createServerFn({ method: "GET" }).handler(getSiteAuthGatesFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).getSiteAuthGatesFn());
var adminSetAuthGatesFn_createServerFn_handler = createServerRpc({
	id: "0c04640d790ad6c35d047532688de9c1d8eca563e65ea7f5dbf22ca103bf0e37",
	name: "adminSetAuthGatesFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminSetAuthGatesFn.__executeServer(opts));
var adminSetAuthGatesFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSetAuthGatesFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminSetAuthGatesFn({ data }));
var listFixturesFn_createServerFn_handler = createServerRpc({
	id: "d9a416bb853c7229b9ba29af46e611f96237c0aa9329d9633954a2c292e1f349",
	name: "listFixturesFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => listFixturesFn.__executeServer(opts));
var listFixturesFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(listFixturesFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).listFixturesFn({ data }));
var listOpenMarketsFn_createServerFn_handler = createServerRpc({
	id: "ea6e28c3d3ff0ef955e32aa8a7d2dee7ce78e6cc10c8128184032942b5d8198c",
	name: "listOpenMarketsFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => listOpenMarketsFn.__executeServer(opts));
var listOpenMarketsFn = createServerFn({ method: "GET" }).handler(listOpenMarketsFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).listOpenMarketsFn());
var adminSaveFixtureFn_createServerFn_handler = createServerRpc({
	id: "da388ba7e2bb22dfb7f3bc0a6b25f2cda0bfb162c7a04dede775c1e636f524fa",
	name: "adminSaveFixtureFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminSaveFixtureFn.__executeServer(opts));
var adminSaveFixtureFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSaveFixtureFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminSaveFixtureFn({ data }));
var adminCreateMarketFn_createServerFn_handler = createServerRpc({
	id: "59c16ec6ed92e24f28dfd3833eadac982f46d2719be7cdb3a9014c3e4959289f",
	name: "adminCreateMarketFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminCreateMarketFn.__executeServer(opts));
var adminCreateMarketFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminCreateMarketFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminCreateMarketFn({ data }));
var placePredictionBetFn_createServerFn_handler = createServerRpc({
	id: "a4768f89c2c38aaac4ed17e87fe7f8484c760b824e588b2ee5611afdddcd9067",
	name: "placePredictionBetFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => placePredictionBetFn.__executeServer(opts));
var placePredictionBetFn = createServerFn({ method: "POST" }).validator((data) => data).handler(placePredictionBetFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).placePredictionBetFn({ data }));
var settleMarketFn_createServerFn_handler = createServerRpc({
	id: "9eea9b7e0096e70de845bf219d5ac0b00b41d646764f488759fb334b07803a1b",
	name: "settleMarketFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => settleMarketFn.__executeServer(opts));
var settleMarketFn = createServerFn({ method: "POST" }).validator((data) => data).handler(settleMarketFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).settleMarketFn({ data }));
var syncFixturesFromApiFn_createServerFn_handler = createServerRpc({
	id: "de9de8e3d2e03e5a8d8545c707096babc2988e2ff8f88f1c6360dc0f63f468f2",
	name: "syncFixturesFromApiFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => syncFixturesFromApiFn.__executeServer(opts));
var syncFixturesFromApiFn = createServerFn({ method: "POST" }).handler(syncFixturesFromApiFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).syncFixturesFromApiFn());
var listSavingsProductsFn_createServerFn_handler = createServerRpc({
	id: "8f94d4e09427787a21f6d75bb9663464a2430889810fd63c6d513e7642047067",
	name: "listSavingsProductsFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => listSavingsProductsFn.__executeServer(opts));
var listSavingsProductsFn = createServerFn({ method: "GET" }).handler(listSavingsProductsFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).listSavingsProductsFn());
var buySharesFn_createServerFn_handler = createServerRpc({
	id: "c909f4272cc47325be63dfe65b0eddfb7a3b23ad0bd48ca2f42f99575717e769",
	name: "buySharesFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => buySharesFn.__executeServer(opts));
var buySharesFn = createServerFn({ method: "POST" }).validator((data) => data).handler(buySharesFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).buySharesFn({ data }));
var adminSaveSavingsProductFn_createServerFn_handler = createServerRpc({
	id: "706efbd3ff2c6989257ecd8753d7c73b97d465b386b0530473df3e93266d3447",
	name: "adminSaveSavingsProductFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminSaveSavingsProductFn.__executeServer(opts));
var adminSaveSavingsProductFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSaveSavingsProductFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminSaveSavingsProductFn({ data }));
var listMyThreadsFn_createServerFn_handler = createServerRpc({
	id: "aa91952cd9cb6c48deb2e041b2df682c7e733bd8395e10d8aeefa0e27089fa29",
	name: "listMyThreadsFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => listMyThreadsFn.__executeServer(opts));
var listMyThreadsFn = createServerFn({ method: "GET" }).handler(listMyThreadsFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).listMyThreadsFn());
var sendMessageFn_createServerFn_handler = createServerRpc({
	id: "9c1aee089413cc4accaeda4031cf2bbaa7573af87662dabc082d90663e96e727",
	name: "sendMessageFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => sendMessageFn.__executeServer(opts));
var sendMessageFn = createServerFn({ method: "POST" }).validator((data) => data).handler(sendMessageFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).sendMessageFn({ data }));
var logSiteErrorFn_createServerFn_handler = createServerRpc({
	id: "bc575f3a5c91dbb9835a8b5d330071560ca67d882a725fa240f6c419a1b42810",
	name: "logSiteErrorFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => logSiteErrorFn.__executeServer(opts));
var logSiteErrorFn = createServerFn({ method: "POST" }).validator((data) => data).handler(logSiteErrorFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).logSiteErrorFn({ data }));
var adminListSiteErrorsFn_createServerFn_handler = createServerRpc({
	id: "80783957a355f6d4dfcbcd8aa3d45e15fa84182f29642264bd8b3cf56c3fb04d",
	name: "adminListSiteErrorsFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminListSiteErrorsFn.__executeServer(opts));
var adminListSiteErrorsFn = createServerFn({ method: "GET" }).handler(adminListSiteErrorsFn_createServerFn_handler, async () => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminListSiteErrorsFn());
var adminResolveSiteErrorFn_createServerFn_handler = createServerRpc({
	id: "5fe66783e48a5d9c2b9e94a41df891ac5fc4bc48eeba49345f11fda0601a538d",
	name: "adminResolveSiteErrorFn",
	filename: "src/lib/news/pools-messaging-ops-function.ts"
}, (opts) => adminResolveSiteErrorFn.__executeServer(opts));
var adminResolveSiteErrorFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminResolveSiteErrorFn_createServerFn_handler, async ({ data }) => (await import("./pools-messaging-ops.server-CR3eZWiT.js")).adminResolveSiteErrorFn({ data }));
//#endregion
export { adminCreateMarketFn_createServerFn_handler, adminListSiteErrorsFn_createServerFn_handler, adminResolveSiteErrorFn_createServerFn_handler, adminSaveFixtureFn_createServerFn_handler, adminSaveSavingsProductFn_createServerFn_handler, adminSetAuthGatesFn_createServerFn_handler, buySharesFn_createServerFn_handler, getSiteAuthGatesFn_createServerFn_handler, listFixturesFn_createServerFn_handler, listMyThreadsFn_createServerFn_handler, listOpenMarketsFn_createServerFn_handler, listSavingsProductsFn_createServerFn_handler, logSiteErrorFn_createServerFn_handler, placePredictionBetFn_createServerFn_handler, sendMessageFn_createServerFn_handler, settleMarketFn_createServerFn_handler, syncFixturesFromApiFn_createServerFn_handler };

//# sourceMappingURL=pools-messaging-ops-function-cE1vwP05.js.map