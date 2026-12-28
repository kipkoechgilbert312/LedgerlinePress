import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BSHgyHUh.js";
//#region src/lib/news/homepage-diagnostics-function.ts?tss-serverfn-split
/** Admin only. Per-section diagnostics from the real server-side selection. Read-only. */
var homepageDiagnosticsFn_createServerFn_handler = createServerRpc({
	id: "fb7a9c5d78898c33301af6981c6d9ddcd1fc6aa5775cb109a79ad4205837a273",
	name: "homepageDiagnosticsFn",
	filename: "src/lib/news/homepage-diagnostics-function.ts"
}, (opts) => homepageDiagnosticsFn.__executeServer(opts));
var homepageDiagnosticsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => {
	const o = d && typeof d === "object" ? d : {};
	return { personaId: typeof o.personaId === "string" ? o.personaId.slice(0, 60) : "" };
}).handler(homepageDiagnosticsFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./homepage-diagnostics.server-D7x-DbNh.js")).computeHomepageDiagnostics(context.userId, data.personaId);
});
//#endregion
export { homepageDiagnosticsFn_createServerFn_handler };

//# sourceMappingURL=homepage-diagnostics-function-DmiMGrd5.js.map