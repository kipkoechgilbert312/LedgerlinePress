import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/api-function.ts?tss-serverfn-split
var deleteStoryFn_createServerFn_handler = createServerRpc({
	id: "6653af834fb646de71691fc4512fd6ef302c033e905c0fc0d5d26700b25c1ae1",
	name: "deleteStoryFn",
	filename: "src/lib/news/api-function.ts"
}, (opts) => deleteStoryFn.__executeServer(opts));
var deleteStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(deleteStoryFn_createServerFn_handler, async ({ data, context }) => (await import("./api.server-C5LJ7Ay5.js")).deleteStoryFn({
	data,
	context
}));
//#endregion
export { deleteStoryFn_createServerFn_handler };

//# sourceMappingURL=api-function-Cy3cK1aX.js.map