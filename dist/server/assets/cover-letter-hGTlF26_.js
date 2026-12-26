import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Oi as jobCvSettingsFn, m as getPage } from "./api-functions-CuxPHAhH.js";
//#region src/routes/services/cover-letter.tsx
var $$splitComponentImporter = () => import("./cover-letter-DEQe8pUx.js");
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

//# sourceMappingURL=cover-letter-hGTlF26_.js.map