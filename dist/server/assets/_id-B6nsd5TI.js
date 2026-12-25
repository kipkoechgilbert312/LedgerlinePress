import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { u as listKenyaCountiesFn } from "./election-polls-function-DI1L5rw9.js";
//#region src/routes/polls/$id.tsx
var $$splitComponentImporter = () => import("./_id-DGNKq7AC.js");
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

//# sourceMappingURL=_id-B6nsd5TI.js.map