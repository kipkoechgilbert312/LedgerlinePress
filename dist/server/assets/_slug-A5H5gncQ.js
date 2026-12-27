import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-B-dvII7t.js";
import { r as getClassifiedFn } from "./revenue-features-function-DM5lVdlT.js";
//#region src/routes/classifieds/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-D7K-A7sy.js");
var Route = createFileRoute("/classifieds/$slug")({
	loader: async ({ params }) => {
		const [home, data] = await Promise.all([getHome(), getClassifiedFn({ data: { slug: params.slug } })]);
		return {
			chrome: home.chrome,
			listing: data.listing
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.listing?.title || "Listing"} · Classifieds · Ledgerline` }, {
		name: "description",
		content: loaderData?.listing?.body_md?.slice(0, 150) || "Classified listing"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-A5H5gncQ.js.map