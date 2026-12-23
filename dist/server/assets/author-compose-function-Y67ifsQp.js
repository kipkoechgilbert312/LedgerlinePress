import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/author-compose-function.ts
/**
* Author article submit/save — uses body + photos columns that exist on articles.
* Never requires body_md (not present on all installs).
*/
/** Persist story using progressive column fallbacks — no body_md dependency */
var authorSubmitArticleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9ecadeeae2efcb1083bd64e1559498a0c8872aebc0e29cb3ff433c96acc60d3b"));
var adminSaveArticleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d6d3c34826338b2c2f7af6fba46b1a92d2b2232530b786e87019aa92f5df38a9"));
//#endregion
export { adminSaveArticleFn, authorSubmitArticleFn };

//# sourceMappingURL=author-compose-function-Y67ifsQp.js.map