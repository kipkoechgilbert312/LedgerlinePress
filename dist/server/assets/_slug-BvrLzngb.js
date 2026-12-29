import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CFSt0ucL.js";
import { t as getCareerPositionFn } from "./career-staff-function-DX2-RUvY.js";
//#region src/routes/careers/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-CCYGv1Kt.js");
var Route = createFileRoute("/careers/$slug")({
	loader: async ({ params }) => {
		const [home, data] = await Promise.all([getHome(), getCareerPositionFn({ data: { slug: params.slug } })]);
		return {
			chrome: home.chrome,
			position: data.position
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.position?.title || "Role"} · Careers · Ledgerline` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-BvrLzngb.js.map