import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-dGiGG_k4.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
//#region src/lib/news/admin-activity-function.ts?tss-serverfn-split
/** Staff: the live activity feed. */
var adminActivityFn_createServerFn_handler = createServerRpc({
	id: "8022142d3e332533a2a88c221efadedd317210e3a087657dd4bd0db50de644c4",
	name: "adminActivityFn",
	filename: "src/lib/news/admin-activity-function.ts"
}, (opts) => adminActivityFn.__executeServer(opts));
var adminActivityFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminActivityFn_createServerFn_handler, async ({ context }) => {
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(String(me[0]?.role || ""))) throw new Error("Staff only");
	return (await import("./admin-activity.server-B8TqMn5W.js")).listActivity();
});
//#endregion
export { adminActivityFn_createServerFn_handler };

//# sourceMappingURL=admin-activity-function-BFqyYmf6.js.map