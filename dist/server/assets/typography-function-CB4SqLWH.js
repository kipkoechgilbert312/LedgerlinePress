import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-Drz9awXo.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/typography-function.ts?tss-serverfn-split
var server = () => import("./typography.server-B7ZcFP3M.js");
var getTypographyFn_createServerFn_handler = createServerRpc({
	id: "01b57440392c1093b77b261be5d38f965acdf10cc11b4507bc129a7a5a5f9b66",
	name: "getTypographyFn",
	filename: "src/lib/news/typography-function.ts"
}, (opts) => getTypographyFn.__executeServer(opts));
var getTypographyFn = createServerFn({ method: "GET" }).handler(getTypographyFn_createServerFn_handler, async () => (await server()).getTypographyFn());
var getTypographyCssFn_createServerFn_handler = createServerRpc({
	id: "7efa4f49718451c1fdd3b321ab4d2c7de8ea251e39f576375f7e1ab9d524ea07",
	name: "getTypographyCssFn",
	filename: "src/lib/news/typography-function.ts"
}, (opts) => getTypographyCssFn.__executeServer(opts));
var getTypographyCssFn = createServerFn({ method: "GET" }).handler(getTypographyCssFn_createServerFn_handler, async () => (await server()).getTypographyCssFn());
var saveTypographyFn_createServerFn_handler = createServerRpc({
	id: "96062d0cceb8cb688b7f54f1b7a10e63acb8627f321a9415afad122d3a85e0dd",
	name: "saveTypographyFn",
	filename: "src/lib/news/typography-function.ts"
}, (opts) => saveTypographyFn.__executeServer(opts));
var saveTypographyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(saveTypographyFn_createServerFn_handler, async ({ data, context }) => (await server()).saveTypographyFn(context.userId, data));
//#endregion
export { getTypographyCssFn_createServerFn_handler, getTypographyFn_createServerFn_handler, saveTypographyFn_createServerFn_handler };

//# sourceMappingURL=typography-function-CB4SqLWH.js.map