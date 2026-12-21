import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { a as getSpacePublicFn } from "./spaces-function-BP4UXCPR.js";
//#region src/routes/spaces/$spaceSlug.tsx
var $$splitComponentImporter = () => import("./_spaceSlug-BzElIfbH.js");
var Route = createFileRoute("/spaces/$spaceSlug")({
	loader: async ({ params }) => {
		const [home, data] = await Promise.all([getHome(), getSpacePublicFn({ data: params.spaceSlug })]);
		return {
			chrome: home.chrome,
			data
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.data?.space ? `${loaderData.data.space.displayName} · Ledgerline` : "Provider" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_spaceSlug-BryzQPrS.js.map