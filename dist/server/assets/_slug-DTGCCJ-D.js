import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { o as getServiceFn } from "./services-Dum7HzWo.js";
import { m as getPage } from "./api-functions-BH0vJHAf.js";
//#region src/routes/services/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-B9SLTESq.js");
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

//# sourceMappingURL=_slug-DTGCCJ-D.js.map