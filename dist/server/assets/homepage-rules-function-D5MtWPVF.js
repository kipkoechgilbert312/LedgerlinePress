import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/homepage-rules-function.ts?tss-serverfn-split
/** Public: the rules shape what every visitor sees. Contains no private data. */
var getHomepageRulesFn_createServerFn_handler = createServerRpc({
	id: "fa20ffac5e59766cf0aa638792124e51540ccc9db7c8079bfa9b8f88995d326c",
	name: "getHomepageRulesFn",
	filename: "src/lib/news/homepage-rules-function.ts"
}, (opts) => getHomepageRulesFn.__executeServer(opts));
var getHomepageRulesFn = createServerFn({ method: "GET" }).handler(getHomepageRulesFn_createServerFn_handler, async () => {
	return (await import("./homepage-rules.server-BonwmKw3.js")).loadHomepageRules();
});
var saveHomepageRuleFn_createServerFn_handler = createServerRpc({
	id: "246dfcaf771d0ffbde4aed9d9979e431a110398da38249aa50b7274a4013d081",
	name: "saveHomepageRuleFn",
	filename: "src/lib/news/homepage-rules-function.ts"
}, (opts) => saveHomepageRuleFn.__executeServer(opts));
var saveHomepageRuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveHomepageRuleFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./homepage-rules.server-BonwmKw3.js")).saveHomepageRule(context.userId, data);
});
var restoreDefaultHomepageFn_createServerFn_handler = createServerRpc({
	id: "8ca43c7a1ca5d3c37310d7a938b122b304b4b5066e5d3d679bec5a21ef0abd88",
	name: "restoreDefaultHomepageFn",
	filename: "src/lib/news/homepage-rules-function.ts"
}, (opts) => restoreDefaultHomepageFn.__executeServer(opts));
var restoreDefaultHomepageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(restoreDefaultHomepageFn_createServerFn_handler, async ({ context }) => {
	return (await import("./homepage-rules.server-BonwmKw3.js")).restoreDefaultHomepage(context.userId);
});
//#endregion
export { getHomepageRulesFn_createServerFn_handler, restoreDefaultHomepageFn_createServerFn_handler, saveHomepageRuleFn_createServerFn_handler };

//# sourceMappingURL=homepage-rules-function-D5MtWPVF.js.map