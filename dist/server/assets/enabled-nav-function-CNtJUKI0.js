import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/enabled-nav-function.ts?tss-serverfn-split
/**
* Hrefs of every ENABLED admin nav link (top, footer, topics).
* Returns null when the lookup fails, so a database hiccup never hides the homepage.
*/
var listEnabledNavHrefsFn_createServerFn_handler = createServerRpc({
	id: "219efb372e2073b985cf38277fb018db9dd1b916661d534d7e1a82f16d1f5929",
	name: "listEnabledNavHrefsFn",
	filename: "src/lib/news/enabled-nav-function.ts"
}, (opts) => listEnabledNavHrefsFn.__executeServer(opts));
var listEnabledNavHrefsFn = createServerFn({ method: "GET" }).handler(listEnabledNavHrefsFn_createServerFn_handler, async () => {
	try {
		const { getDb } = await import("./db-dKBOLXm0.js").then((n) => n.t);
		const r = await (await getDb()).query(`select distinct href from site_nav_links where enabled = true`, []);
		return (Array.isArray(r) ? r : r?.rows ?? []).map((x) => String(x.href || "")).filter(Boolean);
	} catch {
		return null;
	}
});
//#endregion
export { listEnabledNavHrefsFn_createServerFn_handler };

//# sourceMappingURL=enabled-nav-function-CNtJUKI0.js.map