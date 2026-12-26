import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/desk-stats-functions.ts?tss-serverfn-split
/** Desk analytics and security log. Kept apart from api.server so browser code never imports it. */
async function requireRole(userId, roles) {
	const me = await (await getSql())`select role from profiles where user_id = ${userId}`;
	if (!roles.includes(String(me[0]?.role))) throw new Error("Staff only.");
}
var analyticsFn_createServerFn_handler = createServerRpc({
	id: "c877571daa201acbd228e369b326430fa10bf19e10e85047b81c7271eda20537",
	name: "analyticsFn",
	filename: "src/lib/news/desk-stats-functions.ts"
}, (opts) => analyticsFn.__executeServer(opts));
var analyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(analyticsFn_createServerFn_handler, async ({ context }) => {
	await requireRole(context.userId, [
		"admin",
		"super_admin",
		"editor"
	]);
	const { dailyReport, indexedArticles } = await import("./analytics-BtYuRm-l.js");
	return {
		days: await dailyReport(14),
		indexed: await indexedArticles()
	};
});
var securityEventsFn_createServerFn_handler = createServerRpc({
	id: "dd077d75a47addf6d7cdee93ec50943fc7501d4ca8638d8bdda7d6538287f8fe",
	name: "securityEventsFn",
	filename: "src/lib/news/desk-stats-functions.ts"
}, (opts) => securityEventsFn.__executeServer(opts));
var securityEventsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(securityEventsFn_createServerFn_handler, async ({ context }) => {
	await requireRole(context.userId, ["admin", "super_admin"]);
	const { recentSecurityEvents } = await import("./security-DxOHTsy0.js");
	return recentSecurityEvents(50);
});
//#endregion
export { analyticsFn_createServerFn_handler, securityEventsFn_createServerFn_handler };

//# sourceMappingURL=desk-stats-functions-CoHl3yA8.js.map