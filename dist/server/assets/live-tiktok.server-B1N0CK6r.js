import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-xlfG-JoR.js";
import { t as createSsrRpc } from "./createSsrRpc-DwxJvq-W.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
//#region src/lib/news/live-tiktok.server.ts
/**
* TikTok-style LIVE: mute/block, comments toggle, flower gifts (points), match game.
*/
function text(v) {
	return v == null ? "" : String(v);
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
async function isBlockedOrMuted(postId, userId) {
	if ((await q(`select 1 from social_live_blocks where post_id = $1 and user_id = $2`, [postId, userId]))[0]) return {
		blocked: true,
		muted: true
	};
	return {
		blocked: false,
		muted: !!(await q(`select 1 from social_live_mutes where post_id = $1 and user_id = $2
     and (expires_at is null or expires_at > now())`, [postId, userId]))[0]
	};
}
var setLiveCommentsEnabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ce8776cdce34d2b7272e68e6c7edcd77ed95bd5a3ba211a78a6fec24cbd4e9d1"));
var muteLiveViewerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("36790247c5baaac84bf7a76d6446dddfc46b3fa6bf61f7a0aed5fda2734a2fdc"));
var unmuteLiveViewerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3fdbbc2887cd79dd0a14bf044a3177749e523a1c6ed43d3cbe13da851a1fca89"));
var blockLiveViewerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7ed72b57f2e1b33f1ba7926d1326eda508775200df62c868841d8675cc40eb43"));
var unblockLiveViewerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f8c34b28eb416ccaaabcd7dbf6428c7dcd8e43ae84db9fe9c1c1d0d7878616ba"));
var hideLiveCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("751fddf0d397663f706b15c36f86cba1e8621b8fe3dc1f80a0307aa6f20c8401"));
var listLiveModerationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2dd496bdeca98da7ee46777cab67ca0a16c3b49cc1fa31e5db789ddf6ed423bd"));
async function assertCanCommentOnLive(postId, userId) {
	const sess = await q(`select host_id, status, coalesce(comments_enabled, true) as comments_enabled
     from social_live_sessions where post_id = $1`, [postId]);
	if (!sess[0] || text(sess[0].status) !== "live") return;
	if (sess[0].comments_enabled === false) throw new Error("Host has turned comments off.");
	const { blocked, muted } = await isBlockedOrMuted(postId, userId);
	if (blocked) throw new Error("You are blocked from this live.");
	if (muted) throw new Error("You are muted and cannot comment right now.");
}
var getMyLivePointsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("87ce79085bad1d45ad24a871083702a69bf21c704a531670d4bb1178c202371b"));
var listLiveGiftsCatalogFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7fd27415d3b31b8054a975bae2c6bb1354ace41b2c27c8f074f66b72043ea2d4"));
var sendLiveGiftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4d991d28d23c90de246a31ded561c0689638fe0ee79fea0a0c0fe7d8d665b0f6"));
var recentLiveGiftsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("ae214ae4e9693290139c3574f79f1ddf381179d518c00ed0f18a16c65e2076e6"));
var startLiveMatchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("32eaf5f02024608e8750d5d877994091e8c874fe83b536bd85c3d40546c59ad3"));
var joinLiveMatchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2e101635ebf9c7b9d7aadd37061fe67807c33ff70129e4c7f15c338c71cc7d44"));
var endLiveMatchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ca1caf6c7968884ec3a0123d5507676f592d9043f278179a4cf42c4b558bd0c3"));
var getLiveMatchFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("48de119c3f9bc871b1306203305b4f792dd103d3aad041961231bd39c733048d"));
//#endregion
export { assertCanCommentOnLive, blockLiveViewerFn, endLiveMatchFn, getLiveMatchFn, getMyLivePointsFn, hideLiveCommentFn, joinLiveMatchFn, listLiveGiftsCatalogFn, listLiveModerationFn, muteLiveViewerFn, recentLiveGiftsFn, sendLiveGiftFn, setLiveCommentsEnabledFn, startLiveMatchFn, unblockLiveViewerFn, unmuteLiveViewerFn };

//# sourceMappingURL=live-tiktok.server-B1N0CK6r.js.map