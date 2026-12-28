import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
import { a as getGalleryFn } from "./varient-parity-gImSt8lF.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/gallery/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DopQsVQZ.js");
var Route = createFileRoute("/gallery/$slug")({
	head: ({ params, matches }) => {
		const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
		return pageHead(`/gallery/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
	},
	loader: async ({ params }) => {
		const [gallery, home] = await Promise.all([getGalleryFn({ data: params.slug }), getHome()]);
		return {
			gallery,
			chrome: home.chrome
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-QArlbYUh.js.map