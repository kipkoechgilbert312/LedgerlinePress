import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/payments-moderation-publish-function.ts?tss-serverfn-split
var load = () => import("./payments-moderation-publish.server-C2ORIp8n.js");
var getPaymentGatesFn_createServerFn_handler = createServerRpc({
	id: "96e4a110a8a6aa45d6e6f9f445bdcae357335785b8bc1b058c4ba700d939092b",
	name: "getPaymentGatesFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => getPaymentGatesFn.__executeServer(opts));
var getPaymentGatesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(getPaymentGatesFn_createServerFn_handler, async ({ data }) => (await load()).getPaymentGatesFn({ data }));
var adminSetGlobalPaymentGatesFn_createServerFn_handler = createServerRpc({
	id: "5f90aa0429b1a25f3afcc9cbe5f7acfa3444298495aa3ce1683ad1bee0e2dee3",
	name: "adminSetGlobalPaymentGatesFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminSetGlobalPaymentGatesFn.__executeServer(opts));
var adminSetGlobalPaymentGatesFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetGlobalPaymentGatesFn_createServerFn_handler, async ({ data }) => (await load()).adminSetGlobalPaymentGatesFn({ data }));
var adminSetUserPaymentGatesFn_createServerFn_handler = createServerRpc({
	id: "f45128b72b3a1e9f3d4c384ec0e6665197fbc4c1cace7eee4910e8a2cca1a671",
	name: "adminSetUserPaymentGatesFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminSetUserPaymentGatesFn.__executeServer(opts));
var adminSetUserPaymentGatesFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetUserPaymentGatesFn_createServerFn_handler, async ({ data }) => (await load()).adminSetUserPaymentGatesFn({ data }));
var resolvePublishAttributionFn_createServerFn_handler = createServerRpc({
	id: "9e57c987322d31cb26d80daf99337ae9acb4043b0be27b03a2782c5e2533d5eb",
	name: "resolvePublishAttributionFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => resolvePublishAttributionFn.__executeServer(opts));
var resolvePublishAttributionFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(resolvePublishAttributionFn_createServerFn_handler, async ({ data }) => (await load()).resolvePublishAttributionFn({ data }));
var adminSetDefaultPublishAsFn_createServerFn_handler = createServerRpc({
	id: "369b65bb73b80309428ca3bbc72de7edb2ce5d62d0fb0bf3809dc12635bea658",
	name: "adminSetDefaultPublishAsFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminSetDefaultPublishAsFn.__executeServer(opts));
var adminSetDefaultPublishAsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetDefaultPublishAsFn_createServerFn_handler, async ({ data }) => (await load()).adminSetDefaultPublishAsFn({ data }));
var listModerationRulesFn_createServerFn_handler = createServerRpc({
	id: "f375960218c647654055bef1997552ccb83560a3d27c59ce36c5c2db26d28c35",
	name: "listModerationRulesFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => listModerationRulesFn.__executeServer(opts));
var listModerationRulesFn = createServerFn({ method: "GET" }).handler(listModerationRulesFn_createServerFn_handler, async () => (await load()).listModerationRulesFn());
var adminSaveModerationRuleFn_createServerFn_handler = createServerRpc({
	id: "a83b0beef2c9750a31e631f99199226a76bb8974b7c7eb7969be4b2b09a9cc9e",
	name: "adminSaveModerationRuleFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminSaveModerationRuleFn.__executeServer(opts));
var adminSaveModerationRuleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveModerationRuleFn_createServerFn_handler, async ({ data }) => (await load()).adminSaveModerationRuleFn({ data }));
var adminSetUgcVerificationFn_createServerFn_handler = createServerRpc({
	id: "66bf354a6424b808c0da3f15d012a7a5c3f7bf9cac08281edc66e492bd01a9a6",
	name: "adminSetUgcVerificationFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminSetUgcVerificationFn.__executeServer(opts));
var adminSetUgcVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetUgcVerificationFn_createServerFn_handler, async ({ data }) => (await load()).adminSetUgcVerificationFn({ data }));
var adminAddBlockedTermFn_createServerFn_handler = createServerRpc({
	id: "b67b228d3ae9130a7ea2964439cdae472c7b008afae7c905b3e6789776d5ec87",
	name: "adminAddBlockedTermFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminAddBlockedTermFn.__executeServer(opts));
var adminAddBlockedTermFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminAddBlockedTermFn_createServerFn_handler, async ({ data }) => (await load()).adminAddBlockedTermFn({ data }));
var submitForVerificationFn_createServerFn_handler = createServerRpc({
	id: "5c8dad407c9c0a8029296a2e24c11fa5205451c9e80902d5ba51033383e58b56",
	name: "submitForVerificationFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => submitForVerificationFn.__executeServer(opts));
var submitForVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitForVerificationFn_createServerFn_handler, async ({ data }) => (await load()).submitForVerificationFn({ data }));
var adminListVerificationQueueFn_createServerFn_handler = createServerRpc({
	id: "25fa954411fafa4cadb75bb2115c29e703e786aa1a4405fa7c5c24f96b5af0aa",
	name: "adminListVerificationQueueFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminListVerificationQueueFn.__executeServer(opts));
var adminListVerificationQueueFn = createServerFn({ method: "GET" }).handler(adminListVerificationQueueFn_createServerFn_handler, async () => (await load()).adminListVerificationQueueFn());
var adminResolveVerificationFn_createServerFn_handler = createServerRpc({
	id: "f8d45695781ce04eea961238baabfc7629b691ee24f6e705bc42d9598d455dbd",
	name: "adminResolveVerificationFn",
	filename: "src/lib/news/payments-moderation-publish-function.ts"
}, (opts) => adminResolveVerificationFn.__executeServer(opts));
var adminResolveVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminResolveVerificationFn_createServerFn_handler, async ({ data }) => (await load()).adminResolveVerificationFn({ data }));
//#endregion
export { adminAddBlockedTermFn_createServerFn_handler, adminListVerificationQueueFn_createServerFn_handler, adminResolveVerificationFn_createServerFn_handler, adminSaveModerationRuleFn_createServerFn_handler, adminSetDefaultPublishAsFn_createServerFn_handler, adminSetGlobalPaymentGatesFn_createServerFn_handler, adminSetUgcVerificationFn_createServerFn_handler, adminSetUserPaymentGatesFn_createServerFn_handler, getPaymentGatesFn_createServerFn_handler, listModerationRulesFn_createServerFn_handler, resolvePublishAttributionFn_createServerFn_handler, submitForVerificationFn_createServerFn_handler };

//# sourceMappingURL=payments-moderation-publish-function-ClQMNPH9.js.map