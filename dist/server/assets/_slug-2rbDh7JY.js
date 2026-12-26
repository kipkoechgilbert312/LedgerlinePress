import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CuxPHAhH.js";
import { t as getCareerPositionFn } from "./career-staff-function-5-o2W_4E.js";
//#region src/routes/careers/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-CtBwihh5.js");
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

//# sourceMappingURL=_slug-2rbDh7JY.js.map