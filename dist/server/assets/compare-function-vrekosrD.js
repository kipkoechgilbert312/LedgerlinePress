import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/compare-function.ts?tss-serverfn-split
var compareServicesFn_createServerFn_handler = createServerRpc({
	id: "281f4116f86e064a458eb158ed07344553183f49e178cbe12616834612c1d043",
	name: "compareServicesFn",
	filename: "src/lib/news/compare-function.ts"
}, (opts) => compareServicesFn.__executeServer(opts));
var compareServicesFn = createServerFn({ method: "GET" }).validator((data) => data).handler(compareServicesFn_createServerFn_handler, async ({ data }) => {
	const { compareServicesFn: compare } = await import("./platform-scale.server-CezZMrh_.js").then((n) => n.n);
	return compare({ data });
});
//#endregion
export { compareServicesFn_createServerFn_handler };

//# sourceMappingURL=compare-function-vrekosrD.js.map