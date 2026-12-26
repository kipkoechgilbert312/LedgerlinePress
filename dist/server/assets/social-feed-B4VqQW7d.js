import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/social-feed.ts?tss-serverfn-split
/**
* Client-safe server-function entry points for the community feed.
* Database implementation lives in social-feed.server.ts.
*/
var socialSettingsPublicFn_createServerFn_handler = createServerRpc({
	id: "c241e0363294f6ffea3b4ac91acfda2a4181afaa0e2f30068a8e6edbd77c0c57",
	name: "socialSettingsPublicFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialSettingsPublicFn.__executeServer(opts));
var socialSettingsPublicFn = createServerFn({ method: "GET" }).handler(socialSettingsPublicFn_createServerFn_handler, async () => (await import("./social-feed.server-_dXgq8W_.js")).getSocialSettings());
var socialFeedFn_createServerFn_handler = createServerRpc({
	id: "2db9ef7d2eef736ba57b848865a58ffd8f197b4b9c1860c47aaae7b5af49d22e",
	name: "socialFeedFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialFeedFn.__executeServer(opts));
var socialFeedFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(socialFeedFn_createServerFn_handler, async ({ data }) => (await import("./social-feed.server-_dXgq8W_.js")).listFeed(data || {}));
var socialFeedAuthFn_createServerFn_handler = createServerRpc({
	id: "f7968598eb890fcefd6001780c60352eb64286814819c0ca7ed1c0942f248fc3",
	name: "socialFeedAuthFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialFeedAuthFn.__executeServer(opts));
var socialFeedAuthFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(socialFeedAuthFn_createServerFn_handler, async ({ context, data }) => (await import("./social-feed.server-_dXgq8W_.js")).listFeed({
	...data,
	viewerId: context.userId || context.user?.id
}));
var createSocialPostFn_createServerFn_handler = createServerRpc({
	id: "53f926a944c60d028d08e6dc592372bd8249c06d55f4310df41da2c27fdf8eaa",
	name: "createSocialPostFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => createSocialPostFn.__executeServer(opts));
var createSocialPostFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSocialPostFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) return {
		ok: false,
		message: "Sign in to post."
	};
	return (await import("./social-feed.server-_dXgq8W_.js")).createPost({
		userId: context.userId || context.user?.id,
		...data
	});
});
var socialViewFn_createServerFn_handler = createServerRpc({
	id: "abe0939e9120acb1d3c2584ce5637705856ce7aae1f98f4131099a7ffe5b21bf",
	name: "socialViewFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialViewFn.__executeServer(opts));
var socialViewFn = createServerFn({ method: "POST" }).validator((d) => d).handler(socialViewFn_createServerFn_handler, async ({ data }) => {
	await (await import("./social-feed.server-_dXgq8W_.js")).recordPostView(data.postId, data.viewerKey);
	return { ok: true };
});
var socialLikeFn_createServerFn_handler = createServerRpc({
	id: "69504f33e36226b5e992ba82726644db7cf63071115bff5547fc618eced04d1e",
	name: "socialLikeFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialLikeFn.__executeServer(opts));
var socialLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(socialLikeFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).togglePostLike(context.userId || context.user?.id, data.postId);
});
var socialCommentFn_createServerFn_handler = createServerRpc({
	id: "0dece17287c8fcdd23d8558d92f20e461ea6455a5542444f8525b1119d9b4868",
	name: "socialCommentFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialCommentFn.__executeServer(opts));
var socialCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(socialCommentFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	const m = await import("./social-feed.server-_dXgq8W_.js");
	await m.addPostComment(context.userId || context.user?.id, data.postId, data.body);
	return m.listPostComments(data.postId);
});
var socialCommentsFn_createServerFn_handler = createServerRpc({
	id: "2f4998e8463493f505aacce0d028c99ad33cdb6bf533f65962e5cc7982d6a98d",
	name: "socialCommentsFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialCommentsFn.__executeServer(opts));
var socialCommentsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(socialCommentsFn_createServerFn_handler, async ({ data }) => (await import("./social-feed.server-_dXgq8W_.js")).listPostComments(data.postId));
var socialShareFn_createServerFn_handler = createServerRpc({
	id: "73f70a51242c8ce02b04097facb1faa12cdc1335ce699405d2d333b78a020b7e",
	name: "socialShareFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialShareFn.__executeServer(opts));
var socialShareFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(socialShareFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	await (await import("./social-feed.server-_dXgq8W_.js")).sharePost(context.userId || context.user?.id, data.postId);
	return { ok: true };
});
var friendRequestFn_createServerFn_handler = createServerRpc({
	id: "762ffb90ccedb35fca02e5e24de731c35a020e2ad41fce34ee5e5c4c6530b70f",
	name: "friendRequestFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => friendRequestFn.__executeServer(opts));
var friendRequestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(friendRequestFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).sendFriendRequest(context.userId || context.user?.id, data.toUserId);
});
var friendRespondFn_createServerFn_handler = createServerRpc({
	id: "bfa155994f59d7496836e4c2a2935e2969e4a6a4aeba08cd060419bc68650c1a",
	name: "friendRespondFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => friendRespondFn.__executeServer(opts));
var friendRespondFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(friendRespondFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).respondFriendRequest(context.userId || context.user?.id, data.requestId, data.accept);
});
var friendRequestsFn_createServerFn_handler = createServerRpc({
	id: "d31bfd94601bed458762afdbd999d202146b1c3c6c549223aa103f2ef3ba4339",
	name: "friendRequestsFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => friendRequestsFn.__executeServer(opts));
var friendRequestsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(friendRequestsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) return [];
	return (await import("./social-feed.server-_dXgq8W_.js")).listFriendRequests(context.userId || context.user?.id);
});
var friendsListFn_createServerFn_handler = createServerRpc({
	id: "efc92141c84b06c04df4f294fd120f0ff3c3630cf9748e40b99f40811f81599d",
	name: "friendsListFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => friendsListFn.__executeServer(opts));
var friendsListFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(friendsListFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) return [];
	return (await import("./social-feed.server-_dXgq8W_.js")).listFriends(context.userId || context.user?.id);
});
var mySocialStatsFn_createServerFn_handler = createServerRpc({
	id: "acf2a02bd76ac2695d2814baec228d390e922ff35996e4cafc3838dfbfa861d1",
	name: "mySocialStatsFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => mySocialStatsFn.__executeServer(opts));
var mySocialStatsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(mySocialStatsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).mySocialStats(context.userId || context.user?.id);
});
var saveSocialSettingsFn_createServerFn_handler = createServerRpc({
	id: "9b3f5bcc8a261803c1650eb6b489d76cbe07f932a65518e2f1ea10145054e9c8",
	name: "saveSocialSettingsFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => saveSocialSettingsFn.__executeServer(opts));
var saveSocialSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveSocialSettingsFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).saveSocialSettings(context.userId || context.user?.id, data);
});
var socialSettingsAdminFn_createServerFn_handler = createServerRpc({
	id: "e5d809586562660a51832c1b35af9cc738c6c1ca8e01b72d38367ec9ae0065ad",
	name: "socialSettingsAdminFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => socialSettingsAdminFn.__executeServer(opts));
var socialSettingsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(socialSettingsAdminFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).getSocialSettings();
});
var adminPendingSocialFn_createServerFn_handler = createServerRpc({
	id: "1ca0a2e86a289445600ed75c9a4b3f89030cab09b5e18326fdeaf1f48ceafe21",
	name: "adminPendingSocialFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => adminPendingSocialFn.__executeServer(opts));
var adminPendingSocialFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminPendingSocialFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).adminListPendingPosts(context.userId || context.user?.id);
});
var adminModerateSocialFn_createServerFn_handler = createServerRpc({
	id: "41c6125d99e1a6c9cd2da8e939061beec7e7e43b32d0e83945ddb45e58cbacc9",
	name: "adminModerateSocialFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => adminModerateSocialFn.__executeServer(opts));
var adminModerateSocialFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminModerateSocialFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).adminModeratePost(context.userId || context.user?.id, data.postId, data.decision);
});
var unfriendFn_createServerFn_handler = createServerRpc({
	id: "6fc8e6786ac95bbc60f35d0c326f35201c36cf11f20d4e5749bfba5a692fbdf2",
	name: "unfriendFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => unfriendFn.__executeServer(opts));
var unfriendFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(unfriendFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).unfriend(context.userId || context.user?.id, data.otherUserId);
});
var unfollowSocialFn_createServerFn_handler = createServerRpc({
	id: "7b0bb7fab45eff6ee8669459c6b1b31f84f104a0fa4345959e5dd23da9628b6f",
	name: "unfollowSocialFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => unfollowSocialFn.__executeServer(opts));
var unfollowSocialFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(unfollowSocialFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).unfollowSocialUser(context.userId || context.user?.id, data.followingId);
});
var listQuoteBackgroundsFn_createServerFn_handler = createServerRpc({
	id: "efcf36f711231e5a3640eb9d9a54de4fdc4dcefe3ed6a70a1263659bf35a98bf",
	name: "listQuoteBackgroundsFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => listQuoteBackgroundsFn.__executeServer(opts));
var listQuoteBackgroundsFn = createServerFn({ method: "GET" }).handler(listQuoteBackgroundsFn_createServerFn_handler, async () => (await import("./social-feed.server-_dXgq8W_.js")).listQuoteBackgrounds());
var followHashtagFn_createServerFn_handler = createServerRpc({
	id: "f9b19d1772490e54bf9434799608ac519a430426b5115d7f1057c39b28ee6a88",
	name: "followHashtagFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => followHashtagFn.__executeServer(opts));
var followHashtagFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(followHashtagFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).followHashtag(context.userId || context.user?.id, data.tag);
});
var followUserFn_createServerFn_handler = createServerRpc({
	id: "607860397ced5b061ecc3be93f35e991f03bf66d65d3a09e93309374165e748f",
	name: "followUserFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => followUserFn.__executeServer(opts));
var followUserFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(followUserFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).followUser(context.userId || context.user?.id, data.userId);
});
var encourageFollowFn_createServerFn_handler = createServerRpc({
	id: "ca0e3962c9a1bfe2149d07ffa8d6aa658598bfa011d2a0984fff2d38b41e0c2c",
	name: "encourageFollowFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => encourageFollowFn.__executeServer(opts));
var encourageFollowFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(encourageFollowFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).encourageFollow(data.friendId);
});
var myCreatorDashboardFn_createServerFn_handler = createServerRpc({
	id: "78f2e5fb96bba6ac9198a7eb72fdd55888e245d1ff8d95d0bed3ef7f48e2d709",
	name: "myCreatorDashboardFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => myCreatorDashboardFn.__executeServer(opts));
var myCreatorDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myCreatorDashboardFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).getMyCreatorDashboard(context.userId || context.user?.id);
});
var saveCreatorPaymentFn_createServerFn_handler = createServerRpc({
	id: "163c524f70e95017853ee1399f2d1e33a810fa1839113cd01d80a9a9d5924e41",
	name: "saveCreatorPaymentFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => saveCreatorPaymentFn.__executeServer(opts));
var saveCreatorPaymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveCreatorPaymentFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).saveCreatorPayment(context.userId || context.user?.id, data);
});
var runSocialAutoBatchFn_createServerFn_handler = createServerRpc({
	id: "a361d0350084d25360df995d03bc09ac1db571b7f20238a5ecb7e3f2934604a5",
	name: "runSocialAutoBatchFn",
	filename: "src/lib/news/social-feed.ts"
}, (opts) => runSocialAutoBatchFn.__executeServer(opts));
var runSocialAutoBatchFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(runSocialAutoBatchFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId && !context.user?.id) throw new Error("Sign in");
	return (await import("./social-feed.server-_dXgq8W_.js")).runSocialAutoBatchForAdmin(context.userId || context.user?.id);
});
//#endregion
export { adminModerateSocialFn_createServerFn_handler, adminPendingSocialFn_createServerFn_handler, createSocialPostFn_createServerFn_handler, encourageFollowFn_createServerFn_handler, followHashtagFn_createServerFn_handler, followUserFn_createServerFn_handler, friendRequestFn_createServerFn_handler, friendRequestsFn_createServerFn_handler, friendRespondFn_createServerFn_handler, friendsListFn_createServerFn_handler, listQuoteBackgroundsFn_createServerFn_handler, myCreatorDashboardFn_createServerFn_handler, mySocialStatsFn_createServerFn_handler, runSocialAutoBatchFn_createServerFn_handler, saveCreatorPaymentFn_createServerFn_handler, saveSocialSettingsFn_createServerFn_handler, socialCommentFn_createServerFn_handler, socialCommentsFn_createServerFn_handler, socialFeedAuthFn_createServerFn_handler, socialFeedFn_createServerFn_handler, socialLikeFn_createServerFn_handler, socialSettingsAdminFn_createServerFn_handler, socialSettingsPublicFn_createServerFn_handler, socialShareFn_createServerFn_handler, socialViewFn_createServerFn_handler, unfollowSocialFn_createServerFn_handler, unfriendFn_createServerFn_handler };

//# sourceMappingURL=social-feed-B4VqQW7d.js.map