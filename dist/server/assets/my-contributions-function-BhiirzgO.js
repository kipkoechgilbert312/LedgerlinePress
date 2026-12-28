import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/my-contributions-function.ts?tss-serverfn-split
/** The signed-in caller's own contribution summary. Owner-only by construction. */
var myContributionsFn_createServerFn_handler = createServerRpc({
	id: "053f13bd37ed5d2f6c04d8308d62d7e57e389d5f7590b1437f41117de2a24c7a",
	name: "myContributionsFn",
	filename: "src/lib/news/my-contributions-function.ts"
}, (opts) => myContributionsFn.__executeServer(opts));
var myContributionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(myContributionsFn_createServerFn_handler, async ({ context }) => {
	return (await import("./my-contributions.server-BJJ9VdJj.js")).loadMyContributions(context.userId);
});
//#endregion
export { myContributionsFn_createServerFn_handler };

//# sourceMappingURL=my-contributions-function-BhiirzgO.js.map