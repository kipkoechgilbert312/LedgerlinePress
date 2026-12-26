import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { n as optionalAuthMiddleware, t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/open-feed-function.ts?tss-serverfn-split
var listActivitiesFn_createServerFn_handler = createServerRpc({
	id: "0fb6c2e810e896aeb7f4d6b42e9000dab93b52a56b705bf9476fcc7e7ce800d8",
	name: "listActivitiesFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => listActivitiesFn.__executeServer(opts));
var listActivitiesFn = createServerFn({ method: "GET" }).handler(listActivitiesFn_createServerFn_handler, async () => {
	return (await import("./open-feed.server-B0v8mcWe.js")).listActivitiesFn();
});
var openFeedFn_createServerFn_handler = createServerRpc({
	id: "dc6515fa243537c1f449cee8cc94a105d0fbf7f5e71551888c0de94e9a47ee1b",
	name: "openFeedFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => openFeedFn.__executeServer(opts));
var openFeedFn = createServerFn({ method: "GET" }).middleware([optionalAuthMiddleware]).validator((d = {}) => d).handler(openFeedFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).openFeedFn({
		data,
		context
	});
});
var peopleYouMayKnowFn_createServerFn_handler = createServerRpc({
	id: "1bcde61e168fc306d4875e5be9a9f82f4c77fac505fe17abfa3b2216e7be3b5a",
	name: "peopleYouMayKnowFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => peopleYouMayKnowFn.__executeServer(opts));
var peopleYouMayKnowFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(peopleYouMayKnowFn_createServerFn_handler, async ({ context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).peopleYouMayKnowFn({ context });
});
var importContactsFn_createServerFn_handler = createServerRpc({
	id: "76fd39d629e3529e490ee1f948ab192bc5c203795bd2d84d9ad7abe61df34519",
	name: "importContactsFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => importContactsFn.__executeServer(opts));
var importContactsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(importContactsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).importContactsFn({
		data,
		context
	});
});
var setContactsOptInFn_createServerFn_handler = createServerRpc({
	id: "7a46f2e8117f56106786c91f2c49a546be3c22315a35096d85abe14dc498a88e",
	name: "setContactsOptInFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => setContactsOptInFn.__executeServer(opts));
var setContactsOptInFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setContactsOptInFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).setContactsOptInFn({
		data,
		context
	});
});
var createOpenPostFn_createServerFn_handler = createServerRpc({
	id: "20084f131bdc428807e0c19b2f0e3bb063181be7d1ff46e718205b6f88c0277b",
	name: "createOpenPostFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => createOpenPostFn.__executeServer(opts));
var createOpenPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createOpenPostFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).createOpenPostFn({
		data,
		context
	});
});
var endLiveFn_createServerFn_handler = createServerRpc({
	id: "fa64a4281f768e68c4f6517c086bb475224c8bf58078eb088202c8b055b272e9",
	name: "endLiveFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => endLiveFn.__executeServer(opts));
var endLiveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(endLiveFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).endLiveFn({
		data,
		context
	});
});
var liveNowFn_createServerFn_handler = createServerRpc({
	id: "14e5b9182a4abaa8119d01632eff015062f85edf10aaaeb2a9d294e66a603b64",
	name: "liveNowFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => liveNowFn.__executeServer(opts));
var liveNowFn = createServerFn({ method: "GET" }).handler(liveNowFn_createServerFn_handler, async () => {
	return (await import("./open-feed.server-B0v8mcWe.js")).liveNowFn();
});
var friendRequestOpenFn_createServerFn_handler = createServerRpc({
	id: "94b1c5397596eb1d88aa4dc070592102e1b78c6555dd8175ace0b0c8249a0f01",
	name: "friendRequestOpenFn",
	filename: "src/lib/news/open-feed-function.ts"
}, (opts) => friendRequestOpenFn.__executeServer(opts));
var friendRequestOpenFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(friendRequestOpenFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed.server-B0v8mcWe.js")).friendRequestOpenFn({
		data,
		context
	});
});
//#endregion
export { createOpenPostFn_createServerFn_handler, endLiveFn_createServerFn_handler, friendRequestOpenFn_createServerFn_handler, importContactsFn_createServerFn_handler, listActivitiesFn_createServerFn_handler, liveNowFn_createServerFn_handler, openFeedFn_createServerFn_handler, peopleYouMayKnowFn_createServerFn_handler, setContactsOptInFn_createServerFn_handler };

//# sourceMappingURL=open-feed-function-urYGK8aU.js.map