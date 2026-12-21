import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/verification-function.ts?tss-serverfn-split
var siteActionSettingsFn_createServerFn_handler = createServerRpc({
	id: "6f4380661f349afc5e1579cf439c802bf12d8af4ec3b26008ae5974ac194b9bd",
	name: "siteActionSettingsFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => siteActionSettingsFn.__executeServer(opts));
var siteActionSettingsFn = createServerFn({ method: "GET" }).handler(siteActionSettingsFn_createServerFn_handler, async () => {
	return (await import("./verification.server-6bGn6vYV.js")).siteActionSettingsFn();
});
var myVerificationStatusFn_createServerFn_handler = createServerRpc({
	id: "46535a0422eb6343bbb56d139a5125bf73a4821395c3b58caa7086da04697141",
	name: "myVerificationStatusFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => myVerificationStatusFn.__executeServer(opts));
var myVerificationStatusFn = createServerFn({ method: "GET" }).handler(myVerificationStatusFn_createServerFn_handler, async () => {
	return (await import("./verification.server-6bGn6vYV.js")).myVerificationStatusFn();
});
var submitVerificationRequestFn_createServerFn_handler = createServerRpc({
	id: "80612750c9b0450dd01b28bad7dd675c50a41a247c0f77feea297261255d7af1",
	name: "submitVerificationRequestFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => submitVerificationRequestFn.__executeServer(opts));
var submitVerificationRequestFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitVerificationRequestFn_createServerFn_handler, async ({ data }) => {
	return (await import("./verification.server-6bGn6vYV.js")).submitVerificationRequestFn({ data });
});
var markVerificationPaidFn_createServerFn_handler = createServerRpc({
	id: "910c75c0982a0a0f444f5fb1276052356043f9279285ee9428a1b022a8cb5792",
	name: "markVerificationPaidFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => markVerificationPaidFn.__executeServer(opts));
var markVerificationPaidFn = createServerFn({ method: "POST" }).validator((d) => d).handler(markVerificationPaidFn_createServerFn_handler, async ({ data }) => {
	return (await import("./verification.server-6bGn6vYV.js")).markVerificationPaidFn({ data });
});
var setMyAvatarStyleFn_createServerFn_handler = createServerRpc({
	id: "ea8ddc93bb98caf229986a730e03a41dbbb959e36156fc5c09194ddfa0eb2ba9",
	name: "setMyAvatarStyleFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => setMyAvatarStyleFn.__executeServer(opts));
var setMyAvatarStyleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setMyAvatarStyleFn_createServerFn_handler, async ({ data }) => {
	return (await import("./verification.server-6bGn6vYV.js")).setMyAvatarStyleFn({ data });
});
var adminReviewVerificationFn_createServerFn_handler = createServerRpc({
	id: "d0e94cfcc9e15583ba944afcb791b706224aa136702ed5a5f4aea6c1df41381d",
	name: "adminReviewVerificationFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => adminReviewVerificationFn.__executeServer(opts));
var adminReviewVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminReviewVerificationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./verification.server-6bGn6vYV.js")).adminReviewVerificationFn({ data });
});
var adminListVerificationFn_createServerFn_handler = createServerRpc({
	id: "92e14d75f612147bb1b170327513dc0d25b2c364ab255d10b4814834e347db20",
	name: "adminListVerificationFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => adminListVerificationFn.__executeServer(opts));
var adminListVerificationFn = createServerFn({ method: "GET" }).handler(adminListVerificationFn_createServerFn_handler, async () => {
	return (await import("./verification.server-6bGn6vYV.js")).adminListVerificationFn();
});
var adminSetSiteActionSettingsFn_createServerFn_handler = createServerRpc({
	id: "e9fe17d579aaf78080551b4e2099fd2fe0b83203755efdd4e29057ebb8fd4710",
	name: "adminSetSiteActionSettingsFn",
	filename: "src/lib/news/verification-function.ts"
}, (opts) => adminSetSiteActionSettingsFn.__executeServer(opts));
var adminSetSiteActionSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSetSiteActionSettingsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./verification.server-6bGn6vYV.js")).adminSetSiteActionSettingsFn({ data });
});
//#endregion
export { adminListVerificationFn_createServerFn_handler, adminReviewVerificationFn_createServerFn_handler, adminSetSiteActionSettingsFn_createServerFn_handler, markVerificationPaidFn_createServerFn_handler, myVerificationStatusFn_createServerFn_handler, setMyAvatarStyleFn_createServerFn_handler, siteActionSettingsFn_createServerFn_handler, submitVerificationRequestFn_createServerFn_handler };

//# sourceMappingURL=verification-function-DJlHUl2R.js.map