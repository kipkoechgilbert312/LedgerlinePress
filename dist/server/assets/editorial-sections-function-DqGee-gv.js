import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/editorial-sections-function.ts?tss-serverfn-split
var seedEditorialSectionsFn_createServerFn_handler = createServerRpc({
	id: "f5da80867660eac09c5289d215765e0e6703647170c987997f7753f021657e8d",
	name: "seedEditorialSectionsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => seedEditorialSectionsFn.__executeServer(opts));
var seedEditorialSectionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seedEditorialSectionsFn_createServerFn_handler, async ({ context }) => {
	const mod = await import("./editorial-sections.server-33sPkxrU.js");
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required");
	const { getSql } = await import("./db-CnqLOFf8.js").then((n) => n.t);
	const rows = await (await getSql())`select role from profiles where user_id = ${userId} limit 1`;
	const role = String(rows[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return mod.seedEditorialSections(userId);
});
var listEditorialSectionsFn_createServerFn_handler = createServerRpc({
	id: "f876c3343d698c5887b4d135752e210fd8babf77061d87af8f71f5b633eb8ab1",
	name: "listEditorialSectionsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => listEditorialSectionsFn.__executeServer(opts));
var listEditorialSectionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(listEditorialSectionsFn_createServerFn_handler, async ({ data, context }) => {
	const mod = await import("./editorial-sections.server-33sPkxrU.js");
	const { getSql } = await import("./db-CnqLOFf8.js").then((n) => n.t);
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	const role = String(rows[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
	return mod.listEditorialSections(data);
});
var saveEditorialSectionFn_createServerFn_handler = createServerRpc({
	id: "6716390b66a1e03c33134894f0c98670099ca522d55bb37c20bff2233604be48",
	name: "saveEditorialSectionFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => saveEditorialSectionFn.__executeServer(opts));
var saveEditorialSectionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveEditorialSectionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).saveEditorialSection(data, context);
});
var reorderEditorialSectionsFn_createServerFn_handler = createServerRpc({
	id: "595a87e278fd3fd2e5e424509a9bfc8a43c2da3689e231375979ce65c0b474cd",
	name: "reorderEditorialSectionsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => reorderEditorialSectionsFn.__executeServer(opts));
var reorderEditorialSectionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(reorderEditorialSectionsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).reorderEditorialSections(data.ids || [], context);
});
var addEditorialSectionItemFn_createServerFn_handler = createServerRpc({
	id: "32104d38d9f3494fd6d4fe6a2c9e38ba4f96aa32784e863cc9a08f4608389652",
	name: "addEditorialSectionItemFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => addEditorialSectionItemFn.__executeServer(opts));
var addEditorialSectionItemFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(addEditorialSectionItemFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).addSectionItem(data, context);
});
var removeEditorialSectionItemFn_createServerFn_handler = createServerRpc({
	id: "422fb57849e33fe71dca3c66ce202d98f761ac89a89e2184a6c554c70f6d33e1",
	name: "removeEditorialSectionItemFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => removeEditorialSectionItemFn.__executeServer(opts));
var removeEditorialSectionItemFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(removeEditorialSectionItemFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).removeSectionItem(data, context);
});
var listEditorialSectionItemsFn_createServerFn_handler = createServerRpc({
	id: "8997e68cd6a88fa45d7f8ab128b37bf3b4be94a7cf43f177efdab38020cefb1e",
	name: "listEditorialSectionItemsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => listEditorialSectionItemsFn.__executeServer(opts));
var listEditorialSectionItemsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(listEditorialSectionItemsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).listSectionItems(data.sectionId, context);
});
var getHomepageEditorialSectionsFn_createServerFn_handler = createServerRpc({
	id: "3fdc10078c49984575fbc6c2b8cb6fa63c24fba1968578c05cbb4e21965f13c1",
	name: "getHomepageEditorialSectionsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => getHomepageEditorialSectionsFn.__executeServer(opts));
var getHomepageEditorialSectionsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(getHomepageEditorialSectionsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).getHomepageEditorialSections(data);
});
var getRelatedByEditorialLabelsFn_createServerFn_handler = createServerRpc({
	id: "99857c3bc737adf077d71b931a45a4f3712ac5b5d50e128baf30d9682f90c6b1",
	name: "getRelatedByEditorialLabelsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => getRelatedByEditorialLabelsFn.__executeServer(opts));
var getRelatedByEditorialLabelsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getRelatedByEditorialLabelsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).getRelatedByEditorialLabels(data.articleId, data.limit);
});
var setArticleEditorialFlagsFn_createServerFn_handler = createServerRpc({
	id: "bdb4ec83478d3d49349d87fc65e44369a1f7759e3f2d002f315dfa1b65cd2617",
	name: "setArticleEditorialFlagsFn",
	filename: "src/lib/news/editorial-sections-function.ts"
}, (opts) => setArticleEditorialFlagsFn.__executeServer(opts));
var setArticleEditorialFlagsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(setArticleEditorialFlagsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./editorial-sections.server-33sPkxrU.js")).setArticleEditorialFlags(data, context);
});
//#endregion
export { addEditorialSectionItemFn_createServerFn_handler, getHomepageEditorialSectionsFn_createServerFn_handler, getRelatedByEditorialLabelsFn_createServerFn_handler, listEditorialSectionItemsFn_createServerFn_handler, listEditorialSectionsFn_createServerFn_handler, removeEditorialSectionItemFn_createServerFn_handler, reorderEditorialSectionsFn_createServerFn_handler, saveEditorialSectionFn_createServerFn_handler, seedEditorialSectionsFn_createServerFn_handler, setArticleEditorialFlagsFn_createServerFn_handler };

//# sourceMappingURL=editorial-sections-function-DqGee-gv.js.map