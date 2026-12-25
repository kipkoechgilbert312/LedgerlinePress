import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/open-feed-engage-function.ts?tss-serverfn-split
var replyOpenFeedCommentFn_createServerFn_handler = createServerRpc({
	id: "b0c4bc7ffb334608acc1e79fafdae185315d7d64d0e3c10305931ddc5578a255",
	name: "replyOpenFeedCommentFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => replyOpenFeedCommentFn.__executeServer(opts));
var replyOpenFeedCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(replyOpenFeedCommentFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).replyOpenFeedCommentFn({
		data,
		context
	});
});
var listOpenFeedCommentsFn_createServerFn_handler = createServerRpc({
	id: "dcd83e44c4d6c638466c4c64c158fe66d5e78019711c15784fe9dc41a33c6ffd",
	name: "listOpenFeedCommentsFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => listOpenFeedCommentsFn.__executeServer(opts));
var listOpenFeedCommentsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listOpenFeedCommentsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).listOpenFeedCommentsFn({ data });
});
var reactOpenFeedEmojiFn_createServerFn_handler = createServerRpc({
	id: "cb3efd606e1b213f775fa636b0a1fa42ecbfbc0fc83422a40811340023efb13f",
	name: "reactOpenFeedEmojiFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => reactOpenFeedEmojiFn.__executeServer(opts));
var reactOpenFeedEmojiFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(reactOpenFeedEmojiFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).reactOpenFeedEmojiFn({
		data,
		context
	});
});
var tagFriendsOnPostFn_createServerFn_handler = createServerRpc({
	id: "6e70b56c95c5597effde938b2b48e91f747687eebbc459465941b5d057d87a16",
	name: "tagFriendsOnPostFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => tagFriendsOnPostFn.__executeServer(opts));
var tagFriendsOnPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(tagFriendsOnPostFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).tagFriendsOnPostFn({
		data,
		context
	});
});
var friendRequestWithNotifyFn_createServerFn_handler = createServerRpc({
	id: "d4bb29b97a434f8ce05a41f318777979d84c715814c378b6f149ee527b9fc5e6",
	name: "friendRequestWithNotifyFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => friendRequestWithNotifyFn.__executeServer(opts));
var friendRequestWithNotifyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(friendRequestWithNotifyFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).friendRequestWithNotifyFn({
		data,
		context
	});
});
var listMyNotificationsFn_createServerFn_handler = createServerRpc({
	id: "4175790822cb63b12e740c749988cb25eb8019e809fa02fc11fc3b630dfa3c6e",
	name: "listMyNotificationsFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => listMyNotificationsFn.__executeServer(opts));
var listMyNotificationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMyNotificationsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).listMyNotificationsFn({ context });
});
var markNotificationReadFn_createServerFn_handler = createServerRpc({
	id: "97d4640979320469b3cac47ed362dd3830d23f86b96b8ed0113c6ab57f81e368",
	name: "markNotificationReadFn",
	filename: "src/lib/news/open-feed-engage-function.ts"
}, (opts) => markNotificationReadFn.__executeServer(opts));
var markNotificationReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(markNotificationReadFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./open-feed-engage.server-Ck43T1q-.js")).markNotificationReadFn({
		data,
		context
	});
});
//#endregion
export { friendRequestWithNotifyFn_createServerFn_handler, listMyNotificationsFn_createServerFn_handler, listOpenFeedCommentsFn_createServerFn_handler, markNotificationReadFn_createServerFn_handler, reactOpenFeedEmojiFn_createServerFn_handler, replyOpenFeedCommentFn_createServerFn_handler, tagFriendsOnPostFn_createServerFn_handler };

//# sourceMappingURL=open-feed-engage-function-B45ngmk6.js.map