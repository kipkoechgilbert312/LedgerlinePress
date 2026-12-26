import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/directory-owner-function.ts?tss-serverfn-split
/** The signed-in owner's listings in every status (the public list shows live ones only). */
var myDirectoryListingsFn_createServerFn_handler = createServerRpc({
	id: "b13a040257c00598498bfdc98b73c765f82da66fc633a6e13b9328d292cf26ba",
	name: "myDirectoryListingsFn",
	filename: "src/lib/news/directory-owner-function.ts"
}, (opts) => myDirectoryListingsFn.__executeServer(opts));
var myDirectoryListingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myDirectoryListingsFn_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-xlfG-JoR.js").then((n) => n.t);
	return { listings: await (await getSql())`
      select * from directory_listings where user_id = ${context.userId} order by name limit 100
    ` };
});
//#endregion
export { myDirectoryListingsFn_createServerFn_handler };

//# sourceMappingURL=directory-owner-function-DLWgIHdO.js.map