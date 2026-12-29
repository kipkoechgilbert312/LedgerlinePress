import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/topic-bar-function.ts?tss-serverfn-split
/**
* Topics strip (Home, Politics, …): the admin-managed site categories.
* The same list drives author topic choices and the desk category editor,
* so a category the admin adds appears in the strip and on author dashboards.
*/
var listTopicBarFn_createServerFn_handler = createServerRpc({
	id: "67035518b8dcee85a8a3547f3a1e2347b2eae37a78191c435d6d7a64f17b112c",
	name: "listTopicBarFn",
	filename: "src/lib/news/topic-bar-function.ts"
}, (opts) => listTopicBarFn.__executeServer(opts));
var listTopicBarFn = createServerFn({ method: "POST" }).handler(listTopicBarFn_createServerFn_handler, async () => {
	try {
		return (await (await import("./categories-KnVaOhrh.js").then((n) => n.n)).getSiteCategories()).filter((c) => c.slug && c.label).map((c) => ({
			slug: String(c.slug),
			label: String(c.label)
		}));
	} catch {
		return [];
	}
});
//#endregion
export { listTopicBarFn_createServerFn_handler };

//# sourceMappingURL=topic-bar-function-e0ZpuhLO.js.map