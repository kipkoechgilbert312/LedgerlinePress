import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { a as getServiceFn } from "./services-dHD0Ahn7.js";
import { f as getPage } from "./api-functions--Y-h8BAz.js";
//#region src/routes/services/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-ju63drZe.js");
var Route = createFileRoute("/services/$slug")({
	loader: async ({ params }) => {
		try {
			const [service, page] = await Promise.all([getServiceFn({ data: { slug: params.slug } }).catch(() => null), getPage({ data: "about" }).catch(() => null)]);
			return {
				service,
				chrome: page?.chrome
			};
		} catch {
			return {
				service: null,
				chrome: void 0
			};
		}
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.service?.title || "Service"} · Ledgerline` }, {
		name: "description",
		content: loaderData?.service?.summary || "Premium service"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-pPoyiJGY.js.map