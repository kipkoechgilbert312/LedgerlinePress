import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/self-serve-revenue-function.ts?tss-serverfn-split
var server = () => import("./self-serve-revenue.server-B3uhxek_.js");
var listSelfServeProductsFn_createServerFn_handler = createServerRpc({
	id: "5d7242e06ef9b560090a6c02a080264e714d653f938ac0ad3c7a109eb631301d",
	name: "listSelfServeProductsFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => listSelfServeProductsFn.__executeServer(opts));
var listSelfServeProductsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listSelfServeProductsFn_createServerFn_handler, async ({ data }) => (await server()).listSelfServeProductsFn({ data }));
var adminSaveSelfServeProductFn_createServerFn_handler = createServerRpc({
	id: "2cb82e2b2a4d7cde651bdc7d47ce396b3655b86e194d55edc8bf450dd5d96000",
	name: "adminSaveSelfServeProductFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => adminSaveSelfServeProductFn.__executeServer(opts));
var adminSaveSelfServeProductFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveSelfServeProductFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveSelfServeProductFn({ data }));
var getMonetizationDisplayPolicyFn_createServerFn_handler = createServerRpc({
	id: "452f7c36696ca7d9bd5975c75d11367c87bf8f809b1789cd5d540494dee10d6b",
	name: "getMonetizationDisplayPolicyFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => getMonetizationDisplayPolicyFn.__executeServer(opts));
var getMonetizationDisplayPolicyFn = createServerFn({ method: "GET" }).handler(getMonetizationDisplayPolicyFn_createServerFn_handler, async () => (await server()).getMonetizationDisplayPolicyFn());
var adminSaveMonetizationDisplayPolicyFn_createServerFn_handler = createServerRpc({
	id: "01efba51be2e42e5528f36d1dfd32436018988d0e9468bf00108c55a2ab8fb9a",
	name: "adminSaveMonetizationDisplayPolicyFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => adminSaveMonetizationDisplayPolicyFn.__executeServer(opts));
var adminSaveMonetizationDisplayPolicyFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveMonetizationDisplayPolicyFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveMonetizationDisplayPolicyFn({ data }));
var startSelfServeOrderFn_createServerFn_handler = createServerRpc({
	id: "93e72ef927bcbe56fe2c1c214265e860150c04a7888561b440b54e4a89aae364",
	name: "startSelfServeOrderFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => startSelfServeOrderFn.__executeServer(opts));
var startSelfServeOrderFn = createServerFn({ method: "POST" }).validator((d) => d).handler(startSelfServeOrderFn_createServerFn_handler, async ({ data }) => (await server()).startSelfServeOrderFn({ data }));
var listActivePlacementsFn_createServerFn_handler = createServerRpc({
	id: "60138c3f52f855035767214af59b1ad06230e519f20e8971eb4fc252d39f7e18",
	name: "listActivePlacementsFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => listActivePlacementsFn.__executeServer(opts));
var listActivePlacementsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listActivePlacementsFn_createServerFn_handler, async ({ data }) => (await server()).listActivePlacementsFn({ data }));
var recordPlacementEventFn_createServerFn_handler = createServerRpc({
	id: "b42b4c49eb4358577a34b948b21e6ae7d0a5bbc9c84e2b2d813361ee7a45759c",
	name: "recordPlacementEventFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => recordPlacementEventFn.__executeServer(opts));
var recordPlacementEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordPlacementEventFn_createServerFn_handler, async ({ data }) => (await server()).recordPlacementEventFn({ data }));
var requestBuyerPortalFn_createServerFn_handler = createServerRpc({
	id: "95b88c766ea200c90d40a2b85530ae65180315a77ae90f84fb3a8c7be8c9d28b",
	name: "requestBuyerPortalFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => requestBuyerPortalFn.__executeServer(opts));
var requestBuyerPortalFn = createServerFn({ method: "POST" }).validator((d) => d).handler(requestBuyerPortalFn_createServerFn_handler, async ({ data }) => (await server()).requestBuyerPortalFn({ data }));
var buyerListOrdersFn_createServerFn_handler = createServerRpc({
	id: "b98e85be8267b859c1ebd00cd31a478a6c643b0abc80a627a19a8378b83812a9",
	name: "buyerListOrdersFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => buyerListOrdersFn.__executeServer(opts));
var buyerListOrdersFn = createServerFn({ method: "POST" }).validator((d) => d).handler(buyerListOrdersFn_createServerFn_handler, async ({ data }) => (await server()).buyerListOrdersFn({ data }));
var buyerOptInEarnFn_createServerFn_handler = createServerRpc({
	id: "a60a796f43839df9baf4d1d7ebbda7038f26e7863379b72be3bb1723e0beee6e",
	name: "buyerOptInEarnFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => buyerOptInEarnFn.__executeServer(opts));
var buyerOptInEarnFn = createServerFn({ method: "POST" }).validator((d) => d).handler(buyerOptInEarnFn_createServerFn_handler, async ({ data }) => (await server()).buyerOptInEarnFn({ data }));
var buyerSetNotifyFn_createServerFn_handler = createServerRpc({
	id: "6fb19d66024b71724c475ac449e8710db299cf47b24d7a88153689a470c8cfb3",
	name: "buyerSetNotifyFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => buyerSetNotifyFn.__executeServer(opts));
var buyerSetNotifyFn = createServerFn({ method: "POST" }).validator((d) => d).handler(buyerSetNotifyFn_createServerFn_handler, async ({ data }) => (await server()).buyerSetNotifyFn({ data }));
var sendPerformanceDigestsFn_createServerFn_handler = createServerRpc({
	id: "e7266e417cbf89ec7d4796065a124e356966a089eea5c4f8b66d2b26a69e9af4",
	name: "sendPerformanceDigestsFn",
	filename: "src/lib/news/self-serve-revenue-function.ts"
}, (opts) => sendPerformanceDigestsFn.__executeServer(opts));
var sendPerformanceDigestsFn = createServerFn({ method: "POST" }).handler(sendPerformanceDigestsFn_createServerFn_handler, async () => (await server()).sendPerformanceDigestsFn());
//#endregion
export { adminSaveMonetizationDisplayPolicyFn_createServerFn_handler, adminSaveSelfServeProductFn_createServerFn_handler, buyerListOrdersFn_createServerFn_handler, buyerOptInEarnFn_createServerFn_handler, buyerSetNotifyFn_createServerFn_handler, getMonetizationDisplayPolicyFn_createServerFn_handler, listActivePlacementsFn_createServerFn_handler, listSelfServeProductsFn_createServerFn_handler, recordPlacementEventFn_createServerFn_handler, requestBuyerPortalFn_createServerFn_handler, sendPerformanceDigestsFn_createServerFn_handler, startSelfServeOrderFn_createServerFn_handler };

//# sourceMappingURL=self-serve-revenue-function-L_9LwmIt.js.map