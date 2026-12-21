import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { i as getServiceBySlugFn } from "./spaces-function-BP4UXCPR.js";
//#region src/routes/spaces/$spaceSlug.$serviceSlug.tsx
var $$splitComponentImporter = () => import("./_spaceSlug._serviceSlug-DGmKX56j.js");
var Route = createFileRoute("/spaces/$spaceSlug/$serviceSlug")({
	loader: async ({ params }) => {
		const [home, data] = await Promise.all([getHome(), getServiceBySlugFn({ data: {
			spaceSlug: params.spaceSlug,
			serviceSlug: params.serviceSlug
		} })]);
		return {
			chrome: home.chrome,
			data
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.data?.service ? `${loaderData.data.service.title} · Ledgerline` : "Service · Ledgerline" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_spaceSlug._serviceSlug-Dx2QhX8E.js.map