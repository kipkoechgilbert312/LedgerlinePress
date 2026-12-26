import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
//#region src/lib/news/enabled-nav-function.ts
/**
* Hrefs of every ENABLED admin nav link (top, footer, topics).
* Returns null when the lookup fails, so a database hiccup never hides the homepage.
*/
var listEnabledNavHrefsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("219efb372e2073b985cf38277fb018db9dd1b916661d534d7e1a82f16d1f5929"));
//#endregion
export { listEnabledNavHrefsFn as t };

//# sourceMappingURL=enabled-nav-function-CnDltf8d.js.map