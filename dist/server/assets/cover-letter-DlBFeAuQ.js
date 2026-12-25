import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { gi as jobCvSettingsFn, m as getPage } from "./api-functions-fJfxkxHH.js";
//#region src/routes/services/cover-letter.tsx
var $$splitComponentImporter = () => import("./cover-letter-BkXj2Ext.js");
var Route = createFileRoute("/services/cover-letter")({
	loader: async () => {
		const [page, settings] = await Promise.all([getPage({ data: "about" }), jobCvSettingsFn().catch(() => null)]);
		return {
			chrome: page?.chrome,
			settings
		};
	},
	head: () => ({ meta: [{ title: "Cover letter · Ledgerline" }, {
		name: "description",
		content: "Write a professional cover letter."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=cover-letter-DlBFeAuQ.js.map