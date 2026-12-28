import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { a as franchisePageFn } from "./franchise-COk2AcPo.js";
//#region src/routes/franchises.$slug.tsx
var $$splitComponentImporter = () => import("./franchises._slug-CPHeLJRK.js");
var Route = createFileRoute("/franchises/$slug")({
	loader: ({ params }) => franchisePageFn({ data: { slug: params.slug } }),
	head: ({ loaderData }) => {
		const f = loaderData?.franchise;
		return { meta: f ? [{ title: f.seo_title || f.name }, {
			name: "description",
			content: f.seo_description || f.description
		}] : [] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=franchises._slug-Dzr4MoDb.js.map