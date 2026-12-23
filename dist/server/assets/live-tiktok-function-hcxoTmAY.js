import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/live-tiktok-function.ts?tss-serverfn-split
var setLiveCommentsEnabledFn_createServerFn_handler = createServerRpc({
	id: "10aa71386efdd4b354ca86d45c1fbdf241f949bee47594c7c02b2de07f70610c",
	name: "setLiveCommentsEnabledFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => setLiveCommentsEnabledFn.__executeServer(opts));
var setLiveCommentsEnabledFn = createServerFn({ method: "POST" }).validator((data) => data).handler(setLiveCommentsEnabledFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).setLiveCommentsEnabledFn({ data });
});
var muteLiveViewerFn_createServerFn_handler = createServerRpc({
	id: "ac1a693547ef7eee7f3d15f8b15504db21d10b7ebc0ef9f3543c6e7f248723fc",
	name: "muteLiveViewerFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => muteLiveViewerFn.__executeServer(opts));
var muteLiveViewerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(muteLiveViewerFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).muteLiveViewerFn({ data });
});
var unmuteLiveViewerFn_createServerFn_handler = createServerRpc({
	id: "0bcb74de97d13586a9cdca5aea57e081d33666ff9bb9995f077b1fab82604303",
	name: "unmuteLiveViewerFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => unmuteLiveViewerFn.__executeServer(opts));
var unmuteLiveViewerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(unmuteLiveViewerFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).unmuteLiveViewerFn({ data });
});
var blockLiveViewerFn_createServerFn_handler = createServerRpc({
	id: "b276466ce5dac0c14b43094aeddf3124838a4200e053930a17d9984d79360183",
	name: "blockLiveViewerFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => blockLiveViewerFn.__executeServer(opts));
var blockLiveViewerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(blockLiveViewerFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).blockLiveViewerFn({ data });
});
var unblockLiveViewerFn_createServerFn_handler = createServerRpc({
	id: "62eb48a1a030a852bba8959604f32b1fe272d7320d758cd7ee33181a49570f31",
	name: "unblockLiveViewerFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => unblockLiveViewerFn.__executeServer(opts));
var unblockLiveViewerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(unblockLiveViewerFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).unblockLiveViewerFn({ data });
});
var hideLiveCommentFn_createServerFn_handler = createServerRpc({
	id: "1e9f811c1b69b879d390e310c99d4fa3dcd4e40d386f5cf92a751f8f4c76bf6c",
	name: "hideLiveCommentFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => hideLiveCommentFn.__executeServer(opts));
var hideLiveCommentFn = createServerFn({ method: "POST" }).validator((data) => data).handler(hideLiveCommentFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).hideLiveCommentFn({ data });
});
var listLiveModerationFn_createServerFn_handler = createServerRpc({
	id: "b1fa8a76eddbcb1ec420a0210f5184599873686739935766d36dc9944cbd9779",
	name: "listLiveModerationFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => listLiveModerationFn.__executeServer(opts));
var listLiveModerationFn = createServerFn({ method: "GET" }).validator((data) => data).handler(listLiveModerationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).listLiveModerationFn({ data });
});
var getMyLivePointsFn_createServerFn_handler = createServerRpc({
	id: "3a7d2e27c58ebf137261919ec3df48ff5ff717420c2bf1606c9b27b36a5b7f9f",
	name: "getMyLivePointsFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => getMyLivePointsFn.__executeServer(opts));
var getMyLivePointsFn = createServerFn({ method: "GET" }).handler(getMyLivePointsFn_createServerFn_handler, async () => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).getMyLivePointsFn();
});
var listLiveGiftsCatalogFn_createServerFn_handler = createServerRpc({
	id: "d070081b35a35fdb4c78906011cf1d6d328ae208f8aa68f9e482509ea0a38fba",
	name: "listLiveGiftsCatalogFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => listLiveGiftsCatalogFn.__executeServer(opts));
var listLiveGiftsCatalogFn = createServerFn({ method: "GET" }).handler(listLiveGiftsCatalogFn_createServerFn_handler, async () => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).listLiveGiftsCatalogFn();
});
var sendLiveGiftFn_createServerFn_handler = createServerRpc({
	id: "1c42dfc3dcde79174ea506d3099e92e49af5d403e3f4f8111a2aeac4c95ce435",
	name: "sendLiveGiftFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => sendLiveGiftFn.__executeServer(opts));
var sendLiveGiftFn = createServerFn({ method: "POST" }).validator((data) => data).handler(sendLiveGiftFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).sendLiveGiftFn({ data });
});
var recentLiveGiftsFn_createServerFn_handler = createServerRpc({
	id: "7eebebb4374b9ef9388db5dff53ee6a4089d1884a5e8cb5a2117c7c4ed235df1",
	name: "recentLiveGiftsFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => recentLiveGiftsFn.__executeServer(opts));
var recentLiveGiftsFn = createServerFn({ method: "GET" }).validator((data) => data).handler(recentLiveGiftsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).recentLiveGiftsFn({ data });
});
var startLiveMatchFn_createServerFn_handler = createServerRpc({
	id: "953311773f1320afb18cac491a6ecd30c52054ad82d656d6ee8c9cd9c1cfe050",
	name: "startLiveMatchFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => startLiveMatchFn.__executeServer(opts));
var startLiveMatchFn = createServerFn({ method: "POST" }).validator((data) => data).handler(startLiveMatchFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).startLiveMatchFn({ data });
});
var joinLiveMatchFn_createServerFn_handler = createServerRpc({
	id: "6088218349ef092010f5482aa4f1725b7518a296ca34d4a56e41f96d2258ef5e",
	name: "joinLiveMatchFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => joinLiveMatchFn.__executeServer(opts));
var joinLiveMatchFn = createServerFn({ method: "POST" }).validator((data) => data).handler(joinLiveMatchFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).joinLiveMatchFn({ data });
});
var endLiveMatchFn_createServerFn_handler = createServerRpc({
	id: "9b67763f6f2161f6cb0664f19c4c3d7aebd053a10e7afb7031108ecfdc4fa43f",
	name: "endLiveMatchFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => endLiveMatchFn.__executeServer(opts));
var endLiveMatchFn = createServerFn({ method: "POST" }).validator((data) => data).handler(endLiveMatchFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).endLiveMatchFn({ data });
});
var getLiveMatchFn_createServerFn_handler = createServerRpc({
	id: "2cff5504fdac9f4d557082fd077fe5f083f5619ca3d74235a2362809a7336db3",
	name: "getLiveMatchFn",
	filename: "src/lib/news/live-tiktok-function.ts"
}, (opts) => getLiveMatchFn.__executeServer(opts));
var getLiveMatchFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getLiveMatchFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-tiktok.server-C608ZjAI.js")).getLiveMatchFn({ data });
});
//#endregion
export { blockLiveViewerFn_createServerFn_handler, endLiveMatchFn_createServerFn_handler, getLiveMatchFn_createServerFn_handler, getMyLivePointsFn_createServerFn_handler, hideLiveCommentFn_createServerFn_handler, joinLiveMatchFn_createServerFn_handler, listLiveGiftsCatalogFn_createServerFn_handler, listLiveModerationFn_createServerFn_handler, muteLiveViewerFn_createServerFn_handler, recentLiveGiftsFn_createServerFn_handler, sendLiveGiftFn_createServerFn_handler, setLiveCommentsEnabledFn_createServerFn_handler, startLiveMatchFn_createServerFn_handler, unblockLiveViewerFn_createServerFn_handler, unmuteLiveViewerFn_createServerFn_handler };

//# sourceMappingURL=live-tiktok-function-hcxoTmAY.js.map