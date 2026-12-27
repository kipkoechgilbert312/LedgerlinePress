import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BKfgNSTP.js";
import { t as authMiddleware } from "./middleware-Bo0GXmwY.js";
//#region src/lib/news/admin-profile-function.ts
var updateAdminProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5a89395a53ee97f24ed469522184143aef38f59d76601262e98da5b99b157fc5"));
//#endregion
export { updateAdminProfileFn };

//# sourceMappingURL=admin-profile-function-DPyoZeHS.js.map