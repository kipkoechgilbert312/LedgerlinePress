import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/admin-profile-function.ts?tss-serverfn-split
var updateAdminProfileFn_createServerFn_handler = createServerRpc({
	id: "5a89395a53ee97f24ed469522184143aef38f59d76601262e98da5b99b157fc5",
	name: "updateAdminProfileFn",
	filename: "src/lib/news/admin-profile-function.ts"
}, (opts) => updateAdminProfileFn.__executeServer(opts));
var updateAdminProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(updateAdminProfileFn_createServerFn_handler, async ({ data, context }) => (await import("./admin-profile.server-DZ2OdQq4.js")).updateAdminProfile(context.userId, data));
//#endregion
export { updateAdminProfileFn_createServerFn_handler };

//# sourceMappingURL=admin-profile-function-ClRdDFh-.js.map