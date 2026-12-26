import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/distribution-function.ts?tss-serverfn-split
var getDistributionSettingsFn_createServerFn_handler = createServerRpc({
	id: "7a49d582f92a504dc120a90eb5f8734f17bd3ed8e7683ed5836df31e3b8ddde6",
	name: "getDistributionSettingsFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => getDistributionSettingsFn.__executeServer(opts));
var getDistributionSettingsFn = createServerFn({ method: "GET" }).handler(getDistributionSettingsFn_createServerFn_handler, async () => (await import("./distribution.server-QBQmXkd2.js")).getDistributionSettings());
var adminSaveDistributionSettingsFn_createServerFn_handler = createServerRpc({
	id: "2f4f31b792b4c5befe9aa9b6f7c9eedbcf783f453d2eee1563b4cf342771bd11",
	name: "adminSaveDistributionSettingsFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => adminSaveDistributionSettingsFn.__executeServer(opts));
var adminSaveDistributionSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveDistributionSettingsFn_createServerFn_handler, async ({ data, context }) => (await import("./distribution.server-QBQmXkd2.js")).adminSaveDistributionSettings(data, context));
var resolvePlacementFeedFn_createServerFn_handler = createServerRpc({
	id: "4c5c901b36be6b064540db5e30e1cb76937826ba8bcbc1483051aecf86d2ba49",
	name: "resolvePlacementFeedFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => resolvePlacementFeedFn.__executeServer(opts));
var resolvePlacementFeedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(resolvePlacementFeedFn_createServerFn_handler, async ({ data }) => (await import("./distribution.server-QBQmXkd2.js")).resolvePlacementFeed(data.placement, data.limit));
var trackDistributionEventFn_createServerFn_handler = createServerRpc({
	id: "3e2c6b14b77a2764888a5e4570c7a98ff2ef2ca1b61c03fce537f3b819b03545",
	name: "trackDistributionEventFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => trackDistributionEventFn.__executeServer(opts));
var trackDistributionEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackDistributionEventFn_createServerFn_handler, async ({ data }) => (await import("./distribution.server-QBQmXkd2.js")).trackDistributionEvent(data));
var adminUpsertDistributionAdFn_createServerFn_handler = createServerRpc({
	id: "5c16b97465f58dc188777dcf1514ec9a903ee249bd5445fe3b4a0f26f9e08128",
	name: "adminUpsertDistributionAdFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => adminUpsertDistributionAdFn.__executeServer(opts));
var adminUpsertDistributionAdFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminUpsertDistributionAdFn_createServerFn_handler, async ({ data, context }) => (await import("./distribution.server-QBQmXkd2.js")).adminUpsertDistributionAd(data, context));
var adminListDistributionAdsFn_createServerFn_handler = createServerRpc({
	id: "c12632960a8ffe0608d8e0fdbc79bd64c2316c97d93ef72835d74f6774775702",
	name: "adminListDistributionAdsFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => adminListDistributionAdsFn.__executeServer(opts));
var adminListDistributionAdsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListDistributionAdsFn_createServerFn_handler, async ({ context }) => (await import("./distribution.server-QBQmXkd2.js")).adminListDistributionAds(context));
var listDistributionPlacementsFn_createServerFn_handler = createServerRpc({
	id: "6bbc4bb53a1beb6a7665aa7d72c2835d30f3d4b2f6bd6943d31830178a819a3f",
	name: "listDistributionPlacementsFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => listDistributionPlacementsFn.__executeServer(opts));
var listDistributionPlacementsFn = createServerFn({ method: "GET" }).handler(listDistributionPlacementsFn_createServerFn_handler, async () => (await import("./distribution.server-QBQmXkd2.js")).listPlacements());
var registerDistributionItemFn_createServerFn_handler = createServerRpc({
	id: "5c00bb979f9e9e96b894d07dba86902bcc47c9c2f530aabcf75b4658eff2b0b9",
	name: "registerDistributionItemFn",
	filename: "src/lib/news/distribution-function.ts"
}, (opts) => registerDistributionItemFn.__executeServer(opts));
var registerDistributionItemFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(registerDistributionItemFn_createServerFn_handler, async ({ data }) => (await import("./distribution.server-QBQmXkd2.js")).registerDistributionItem(data));
//#endregion
export { adminListDistributionAdsFn_createServerFn_handler, adminSaveDistributionSettingsFn_createServerFn_handler, adminUpsertDistributionAdFn_createServerFn_handler, getDistributionSettingsFn_createServerFn_handler, listDistributionPlacementsFn_createServerFn_handler, registerDistributionItemFn_createServerFn_handler, resolvePlacementFeedFn_createServerFn_handler, trackDistributionEventFn_createServerFn_handler };

//# sourceMappingURL=distribution-function-SotpWxjY.js.map