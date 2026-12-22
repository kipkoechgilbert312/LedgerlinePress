import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/webrtc-live-function.ts?tss-serverfn-split
var startLiveSessionFn_createServerFn_handler = createServerRpc({
	id: "2d1b6abf84a50af914c0d8349d7c43ac5f479789fb45475ce7bda7201f6826c3",
	name: "startLiveSessionFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => startLiveSessionFn.__executeServer(opts));
var startLiveSessionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startLiveSessionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).startLiveSessionFn({
		data,
		context
	});
});
var endLiveSessionFn_createServerFn_handler = createServerRpc({
	id: "8ffbc1e19c24ee65a2e84f807417e7661c058fb9c1ed2df7a1b293425293e489",
	name: "endLiveSessionFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => endLiveSessionFn.__executeServer(opts));
var endLiveSessionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(endLiveSessionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).endLiveSessionFn({
		data,
		context
	});
});
var joinLiveAsViewerFn_createServerFn_handler = createServerRpc({
	id: "4f19edf48b9e6fa3eae40c2dd43e8fec600da214a4df7f190065f210127afab1",
	name: "joinLiveAsViewerFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => joinLiveAsViewerFn.__executeServer(opts));
var joinLiveAsViewerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(joinLiveAsViewerFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).joinLiveAsViewerFn({
		data,
		context
	});
});
var listLiveViewersFn_createServerFn_handler = createServerRpc({
	id: "54df05ec329e8d37af6c98ddad5bc977e62d04ec20fe6189059fefe606ddf729",
	name: "listLiveViewersFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => listLiveViewersFn.__executeServer(opts));
var listLiveViewersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(listLiveViewersFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).listLiveViewersFn({
		data,
		context
	});
});
var postLiveSignalFn_createServerFn_handler = createServerRpc({
	id: "058afdaf35fdfce42553f7d261ba277f18a4dd3f47cc1a5f56b7f46a891a4c00",
	name: "postLiveSignalFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => postLiveSignalFn.__executeServer(opts));
var postLiveSignalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(postLiveSignalFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).postLiveSignalFn({
		data,
		context
	});
});
var pollLiveSignalsFn_createServerFn_handler = createServerRpc({
	id: "e41093cd97316768dc952941a1440d1fda30e9fa6af084064ae3b5b4fd7bed5f",
	name: "pollLiveSignalsFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => pollLiveSignalsFn.__executeServer(opts));
var pollLiveSignalsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(pollLiveSignalsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).pollLiveSignalsFn({
		data,
		context
	});
});
var getLiveSessionFn_createServerFn_handler = createServerRpc({
	id: "598ba252cf776cc2c0c410abbdb3abc5edee5e28203dc631601526ba3aeeb9fe",
	name: "getLiveSessionFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => getLiveSessionFn.__executeServer(opts));
var getLiveSessionFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getLiveSessionFn_createServerFn_handler, async ({ data }) => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).getLiveSessionFn({ data });
});
var iceServersFn_createServerFn_handler = createServerRpc({
	id: "71911bbe12a9a042bc1c230002cbd89244f1126abc0e63e41b1e49238996259d",
	name: "iceServersFn",
	filename: "src/lib/news/webrtc-live-function.ts"
}, (opts) => iceServersFn.__executeServer(opts));
var iceServersFn = createServerFn({ method: "GET" }).handler(iceServersFn_createServerFn_handler, async () => {
	return (await import("./webrtc-live.server-XWfCQEpd.js")).iceServersFn();
});
//#endregion
export { endLiveSessionFn_createServerFn_handler, getLiveSessionFn_createServerFn_handler, iceServersFn_createServerFn_handler, joinLiveAsViewerFn_createServerFn_handler, listLiveViewersFn_createServerFn_handler, pollLiveSignalsFn_createServerFn_handler, postLiveSignalFn_createServerFn_handler, startLiveSessionFn_createServerFn_handler };

//# sourceMappingURL=webrtc-live-function-YZXgV1B5.js.map