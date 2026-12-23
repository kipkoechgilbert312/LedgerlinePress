import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { ai as jobCvSettingsFn, f as getPage } from "./api-functions-C3AETgS6.js";
//#region src/routes/services/cover-letter.tsx
var $$splitComponentImporter = () => import("./cover-letter-BHlktY8n.js");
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

//# sourceMappingURL=cover-letter-49-s5CM7.js.map