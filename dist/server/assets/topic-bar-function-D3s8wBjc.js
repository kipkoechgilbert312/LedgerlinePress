import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
//#region src/lib/news/topic-bar-function.ts
var topic_bar_function_exports = /* @__PURE__ */ __exportAll({ listTopicBarFn: () => listTopicBarFn });
/**
* Topics strip (Home, Politics, …): the admin-managed site categories.
* The same list drives author topic choices and the desk category editor,
* so a category the admin adds appears in the strip and on author dashboards.
*/
var listTopicBarFn = createServerFn({ method: "POST" }).handler(createSsrRpc("67035518b8dcee85a8a3547f3a1e2347b2eae37a78191c435d6d7a64f17b112c"));
//#endregion
export { topic_bar_function_exports as n, listTopicBarFn as t };

//# sourceMappingURL=topic-bar-function-D3s8wBjc.js.map