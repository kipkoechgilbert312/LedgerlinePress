import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
//#region src/lib/news/home-prefs-function.ts?tss-serverfn-split
/**
* Server functions for homepage personalisation. All are authenticated and none is
* stored in the shared site-level homepage cache (strategy section 10).
*/
var getHomePrefsFn_createServerFn_handler = createServerRpc({
	id: "ce2c4ec9dd1865842ccd5ea7e062b4e9fedc256e83471f8a6d06f11e94ee2e1f",
	name: "getHomePrefsFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => getHomePrefsFn.__executeServer(opts));
var getHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getHomePrefsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).loadHomePrefs(context.userId);
});
var saveHomePrefsFn_createServerFn_handler = createServerRpc({
	id: "9b8a687eb3bec5f8131cb553699ef6b4df3d012f787642fc2fdebb4199257374",
	name: "saveHomePrefsFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => saveHomePrefsFn.__executeServer(opts));
var saveHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveHomePrefsFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).saveHomePrefs(context.userId, data);
});
var resetHomePrefsFn_createServerFn_handler = createServerRpc({
	id: "2945a4b3ce691bdfb785948ecb4c0effa4a85eb7f3d472508b4af544bae4b80e",
	name: "resetHomePrefsFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => resetHomePrefsFn.__executeServer(opts));
var resetHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(resetHomePrefsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).resetHomePrefs(context.userId);
});
var setStoryFeedbackFn_createServerFn_handler = createServerRpc({
	id: "94ce28357878ea798b26d881546a86c69b4e1346a581007689a3b11ece3c5f59",
	name: "setStoryFeedbackFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => setStoryFeedbackFn.__executeServer(opts));
var setStoryFeedbackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setStoryFeedbackFn_createServerFn_handler, async ({ context, data }) => {
	const o = data && typeof data === "object" ? data : {};
	return (await import("./home-prefs.server-T58q8_5E.js")).setStoryHidden(context.userId, o.storyId, o.hidden === true);
});
var getRecentCategoriesFn_createServerFn_handler = createServerRpc({
	id: "f50afc8f1921ebcf18d660cbc7882214d53ea5c5765b3a04ace4c0b1f8ae1174",
	name: "getRecentCategoriesFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => getRecentCategoriesFn.__executeServer(opts));
var getRecentCategoriesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getRecentCategoriesFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).loadRecentCategories(context.userId);
});
var setTopicFeedbackFn_createServerFn_handler = createServerRpc({
	id: "8165c36d323075325e141ffa23466cf59a9a53c2c6f4130d9e793e3afc2d1e66",
	name: "setTopicFeedbackFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => setTopicFeedbackFn.__executeServer(opts));
var setTopicFeedbackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setTopicFeedbackFn_createServerFn_handler, async ({ context, data }) => {
	const o = data && typeof data === "object" ? data : {};
	const mode = o.mode === "more" || o.mode === "less" ? o.mode : "clear";
	return (await import("./home-prefs.server-T58q8_5E.js")).setTopicFeedback(context.userId, o.topic, mode);
});
var getReadStoryIdsFn_createServerFn_handler = createServerRpc({
	id: "ac0f2f23832b7f419d323818213a8df0086c57b0b4563cd8f6971338e82a47b6",
	name: "getReadStoryIdsFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => getReadStoryIdsFn.__executeServer(opts));
var getReadStoryIdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getReadStoryIdsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).loadReadStoryIds(context.userId);
});
var getMyContextFn_createServerFn_handler = createServerRpc({
	id: "166ac29169df09a77fa63cfc495a3e87a328212a66c0059cd2aab2b8fd291bce",
	name: "getMyContextFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => getMyContextFn.__executeServer(opts));
var getMyContextFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getMyContextFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).loadMyContext(context.userId);
});
var getFollowedAuthorsFn_createServerFn_handler = createServerRpc({
	id: "78515124b46a736db6b41902250963917d23d97a3f4e5c22b78bdcb022820a4b",
	name: "getFollowedAuthorsFn",
	filename: "src/lib/news/home-prefs-function.ts"
}, (opts) => getFollowedAuthorsFn.__executeServer(opts));
var getFollowedAuthorsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getFollowedAuthorsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./home-prefs.server-T58q8_5E.js")).loadFollowedAuthors(context.userId);
});
//#endregion
export { getFollowedAuthorsFn_createServerFn_handler, getHomePrefsFn_createServerFn_handler, getMyContextFn_createServerFn_handler, getReadStoryIdsFn_createServerFn_handler, getRecentCategoriesFn_createServerFn_handler, resetHomePrefsFn_createServerFn_handler, saveHomePrefsFn_createServerFn_handler, setStoryFeedbackFn_createServerFn_handler, setTopicFeedbackFn_createServerFn_handler };

//# sourceMappingURL=home-prefs-function-8PZKP95B.js.map