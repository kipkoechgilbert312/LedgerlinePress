import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/homepage-preview-function.ts?tss-serverfn-split
/** Admin only. Returns the public stories a persona preview ranks. Read-only. */
var homepagePreviewStoriesFn_createServerFn_handler = createServerRpc({
	id: "4e4cf1196070551f00facc105225542dc94cf5a8f524712588253b8d262345fb",
	name: "homepagePreviewStoriesFn",
	filename: "src/lib/news/homepage-preview-function.ts"
}, (opts) => homepagePreviewStoriesFn.__executeServer(opts));
var homepagePreviewStoriesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(homepagePreviewStoriesFn_createServerFn_handler, async ({ context }) => {
	const mod = await import("./homepage-preview.server-DJdsnM7c.js");
	await mod.assertHomepageAdmin(context.userId);
	return mod.loadPreviewStories();
});
//#endregion
export { homepagePreviewStoriesFn_createServerFn_handler };

//# sourceMappingURL=homepage-preview-function-DhjZHam1.js.map