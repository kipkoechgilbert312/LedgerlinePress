import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { a as getServiceFn } from "./services-DFt8G0t8.js";
import { f as getPage } from "./api-functions-D9t_z3Fp.js";
//#region src/routes/services/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-dz9WVGrS.js");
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

//# sourceMappingURL=_slug-D_GwtWz_.js.map