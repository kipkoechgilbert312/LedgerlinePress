import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
//#region src/lib/news/admin-profile-function.ts
var updateAdminProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5a89395a53ee97f24ed469522184143aef38f59d76601262e98da5b99b157fc5"));
//#endregion
export { updateAdminProfileFn };

//# sourceMappingURL=admin-profile-function-D4EgViF-.js.map