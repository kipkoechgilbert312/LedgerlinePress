import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-Ds-6jnEx.js";
//#region src/lib/news/topic-bar-function.ts
/**
* Topics strip (Home, Politics, …): the admin-managed site categories.
* The same list drives author topic choices and the desk category editor,
* so a category the admin adds appears in the strip and on author dashboards.
*/
var listTopicBarFn = createServerFn({ method: "GET" }).handler(createSsrRpc("67035518b8dcee85a8a3547f3a1e2347b2eae37a78191c435d6d7a64f17b112c"));
//#endregion
export { listTopicBarFn };

//# sourceMappingURL=topic-bar-function-L7fHeGGc.js.map