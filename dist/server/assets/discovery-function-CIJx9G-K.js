import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/discovery-function.ts?tss-serverfn-split
var getCrossRecommendationsFn_createServerFn_handler = createServerRpc({
	id: "dd31927271711048bcebf08614ff036a77c2da8268a37a951a7041e1f7bb288e",
	name: "getCrossRecommendationsFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => getCrossRecommendationsFn.__executeServer(opts));
var getCrossRecommendationsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCrossRecommendationsFn_createServerFn_handler, async ({ data }) => {
	const { getCrossRecommendations } = await import("./discovery.server-BDobJ-XN.js");
	return getCrossRecommendations(data || {});
});
var getDiscoverFeedFn_createServerFn_handler = createServerRpc({
	id: "2eac2a3b63e35c6fedab0c7a509177ca245d1bb4d308f601ef8f00e8c4f56c7f",
	name: "getDiscoverFeedFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => getDiscoverFeedFn.__executeServer(opts));
var getDiscoverFeedFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getDiscoverFeedFn_createServerFn_handler, async ({ data }) => {
	const { getDiscoverFeed } = await import("./discovery.server-BDobJ-XN.js");
	return getDiscoverFeed(data || {});
});
var trackDiscoveryEventFn_createServerFn_handler = createServerRpc({
	id: "9899fecc7f1c4a8b7ebc7f81fc590643d54263c30b28ded4ee21e29e7336741c",
	name: "trackDiscoveryEventFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => trackDiscoveryEventFn.__executeServer(opts));
var trackDiscoveryEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackDiscoveryEventFn_createServerFn_handler, async ({ data }) => {
	const { trackDiscoveryEvent } = await import("./discovery.server-BDobJ-XN.js");
	return trackDiscoveryEvent(data);
});
var getDiscoverySettingsFn_createServerFn_handler = createServerRpc({
	id: "445d445011468dcbcdaab35c1ab6be687f7f8f880074628a6f58861a4a834f33",
	name: "getDiscoverySettingsFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => getDiscoverySettingsFn.__executeServer(opts));
var getDiscoverySettingsFn = createServerFn({ method: "GET" }).handler(getDiscoverySettingsFn_createServerFn_handler, async () => {
	const { getDiscoverySettings } = await import("./discovery.server-BDobJ-XN.js");
	return getDiscoverySettings();
});
var adminSaveDiscoverySettingsFn_createServerFn_handler = createServerRpc({
	id: "ec4469992111f70164bc71a2ad1e205acd0d85d6d705cae4b1b9d2c50e465fcb",
	name: "adminSaveDiscoverySettingsFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => adminSaveDiscoverySettingsFn.__executeServer(opts));
var adminSaveDiscoverySettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveDiscoverySettingsFn_createServerFn_handler, async ({ data, context }) => {
	const { adminSaveDiscoverySettings } = await import("./discovery.server-BDobJ-XN.js");
	return adminSaveDiscoverySettings(data, context);
});
var getDiscoveryAnalyticsFn_createServerFn_handler = createServerRpc({
	id: "b41b754a064d26455e621c325b8bda46dbd7f1e00b1059ddd8693235b763118f",
	name: "getDiscoveryAnalyticsFn",
	filename: "src/lib/news/discovery-function.ts"
}, (opts) => getDiscoveryAnalyticsFn.__executeServer(opts));
var getDiscoveryAnalyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getDiscoveryAnalyticsFn_createServerFn_handler, async ({ context }) => {
	const { getDiscoveryAnalytics } = await import("./discovery.server-BDobJ-XN.js");
	return getDiscoveryAnalytics(context);
});
//#endregion
export { adminSaveDiscoverySettingsFn_createServerFn_handler, getCrossRecommendationsFn_createServerFn_handler, getDiscoverFeedFn_createServerFn_handler, getDiscoveryAnalyticsFn_createServerFn_handler, getDiscoverySettingsFn_createServerFn_handler, trackDiscoveryEventFn_createServerFn_handler };

//# sourceMappingURL=discovery-function-CIJx9G-K.js.map