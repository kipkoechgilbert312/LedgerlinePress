import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
import { t as getCareerPositionFn } from "./career-staff-function-DrnkoJ-Y.js";
//#region src/routes/careers/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-D0UA6Peq.js");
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

//# sourceMappingURL=_slug-CspyYVv5.js.map