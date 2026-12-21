import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/author-profile-function.ts?tss-serverfn-split
var getMyAuthorProfileFn_createServerFn_handler = createServerRpc({
	id: "fb3a33611c73c3f90a10f3cfd89d460acc91fe7647ff77883244d3f852657864",
	name: "getMyAuthorProfileFn",
	filename: "src/lib/news/author-profile-function.ts"
}, (opts) => getMyAuthorProfileFn.__executeServer(opts));
var getMyAuthorProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getMyAuthorProfileFn_createServerFn_handler, async ({ context }) => (await import("./author-profile.server-fb8oncgl.js")).getMyAuthorProfileFn({ context }));
var updateMyAuthorProfileFn_createServerFn_handler = createServerRpc({
	id: "4db59caee84f5785eda9d0102405aaa0587e03ba371c8156182be7082b11fa96",
	name: "updateMyAuthorProfileFn",
	filename: "src/lib/news/author-profile-function.ts"
}, (opts) => updateMyAuthorProfileFn.__executeServer(opts));
var updateMyAuthorProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(updateMyAuthorProfileFn_createServerFn_handler, async ({ data, context }) => (await import("./author-profile.server-fb8oncgl.js")).updateMyAuthorProfileFn({
	data,
	context
}));
//#endregion
export { getMyAuthorProfileFn_createServerFn_handler, updateMyAuthorProfileFn_createServerFn_handler };

//# sourceMappingURL=author-profile-function-CrT0F5vN.js.map