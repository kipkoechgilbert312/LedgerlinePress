import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getHome } from "./api-functions-C-4pwt1W.js";
import { r as getClassifiedFn } from "./revenue-features-function-BJW6RWOK.js";
//#region src/routes/classifieds/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-CyQB9xzF.js");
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

//# sourceMappingURL=_slug-CvuBNCFf.js.map