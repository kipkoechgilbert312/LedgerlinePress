import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-dvII7t.js";
import { n as getSeoLandingFn } from "./growth-function-CjEFXa7T.js";
import { d as searchServicesFn } from "./spaces-function-BxicB7dr.js";
//#region src/routes/services/s.$.tsx
var $$splitComponentImporter = () => import("./s._-Bwz8BAMK.js");
var Route = createFileRoute("/services/s/$")({
	loader: async ({ params }) => {
		const slug = String(params._splat || params["*"] || "").replace(/^\/+/, "");
		const [home, landing] = await Promise.all([getHome(), getSeoLandingFn({ data: slug })]);
		let services = [];
		if (landing?.categorySlug) try {
			services = (await searchServicesFn({ data: {
				category: landing.categorySlug,
				city: landing.locationLabel,
				page: 1,
				limit: 24
			} })).services;
		} catch {
			services = [];
		}
		return {
			chrome: home.chrome,
			landing,
			services,
			slug
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.landing?.title || "Services · Ledgerline" }, {
		name: "description",
		content: loaderData?.landing?.metaDescription || ""
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=s._-TdVGRAh4.js.map