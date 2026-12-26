import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/author-recipe-function.ts?tss-serverfn-split
var authorSubmitRecipeFn_createServerFn_handler = createServerRpc({
	id: "a2811235a7e1e74058208db3a6e2bed64e9b2d6fe9e4dc7082fc9629225be96c",
	name: "authorSubmitRecipeFn",
	filename: "src/lib/news/author-recipe-function.ts"
}, (opts) => authorSubmitRecipeFn.__executeServer(opts));
var authorSubmitRecipeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(authorSubmitRecipeFn_createServerFn_handler, async ({ data, context }) => {
	const userId = String(context?.userId || context?.user?.id || "");
	if (!userId) throw new Error("Sign in required");
	return (await import("./author-recipe.server-Dp0VmAT-.js")).submitAuthorRecipe(userId, data);
});
//#endregion
export { authorSubmitRecipeFn_createServerFn_handler };

//# sourceMappingURL=author-recipe-function-DgTv5nW1.js.map