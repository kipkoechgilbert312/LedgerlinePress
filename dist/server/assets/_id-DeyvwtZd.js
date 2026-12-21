import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { u as listKenyaCountiesFn } from "./election-polls-function-CB5AnnfC.js";
//#region src/routes/polls/$id.tsx
var $$splitComponentImporter = () => import("./_id-B68wUQWi.js");
var Route = createFileRoute("/polls/$id")({
	loader: async ({ params }) => {
		const [home, counties] = await Promise.all([getHome(), listKenyaCountiesFn().catch(() => ({ counties: [] }))]);
		return {
			chrome: home.chrome,
			pollId: params.id,
			counties: counties.counties || []
		};
	},
	head: () => ({ meta: [{ title: "Poll · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_id-DeyvwtZd.js.map