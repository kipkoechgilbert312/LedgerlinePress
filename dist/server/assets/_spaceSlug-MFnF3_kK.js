import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-Bm_HFQTF.js";
import { a as getSpacePublicFn } from "./spaces-function-CA7jaK53.js";
//#region src/routes/spaces/$spaceSlug.tsx
var $$splitComponentImporter = () => import("./_spaceSlug-DFGAJxXU.js");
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

//# sourceMappingURL=_spaceSlug-MFnF3_kK.js.map