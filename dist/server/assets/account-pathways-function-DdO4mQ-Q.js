import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getSql } from "./db-BOmPPaE0.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/account-pathways-function.ts?tss-serverfn-split
/** Public: pathways the register, login and chooser screens show (staff excluded). */
var accountPathwaysFn_createServerFn_handler = createServerRpc({
	id: "4dd334e3ebbb78e099ead327029c36910f24c1e25f54bf792526a820ec3c2645",
	name: "accountPathwaysFn",
	filename: "src/lib/news/account-pathways-function.ts"
}, (opts) => accountPathwaysFn.__executeServer(opts));
var accountPathwaysFn = createServerFn({ method: "GET" }).handler(accountPathwaysFn_createServerFn_handler, async () => {
	try {
		return await (await import("./account-pathways.server-qmvtDkdB.js")).listPathways();
	} catch {
		return [];
	}
});
var adminSavePathwayFn_createServerFn_handler = createServerRpc({
	id: "fa4ccfb9cb84869ef702323b10dd4944698875a1a98c58ee8c9c01519beb61c7",
	name: "adminSavePathwayFn",
	filename: "src/lib/news/account-pathways-function.ts"
}, (opts) => adminSavePathwayFn.__executeServer(opts));
var adminSavePathwayFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	key: String(d?.key ?? "").slice(0, 60),
	fields: d?.fields && typeof d.fields === "object" ? d.fields : {}
})).handler(adminSavePathwayFn_createServerFn_handler, async ({ context, data }) => {
	const me = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	if (!["admin", "super_admin"].includes(String(me[0]?.role || ""))) throw new Error("Admins only");
	return (await import("./account-pathways.server-qmvtDkdB.js")).savePathway(data.key, data.fields);
});
//#endregion
export { accountPathwaysFn_createServerFn_handler, adminSavePathwayFn_createServerFn_handler };

//# sourceMappingURL=account-pathways-function-DdO4mQ-Q.js.map