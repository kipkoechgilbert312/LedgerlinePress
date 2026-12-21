import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage, ti as jobCvSettingsFn } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/services/cover-letter.tsx
var $$splitComponentImporter = () => import("./cover-letter-Dx2UYKXi.js");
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

//# sourceMappingURL=cover-letter-u_M1ludv.js.map