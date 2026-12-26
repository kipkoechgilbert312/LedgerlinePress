import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { o as getServiceFn } from "./services-DbSduYzr.js";
import { m as getPage } from "./api-functions-CuxPHAhH.js";
//#region src/routes/services/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DRzH4mC0.js");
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

//# sourceMappingURL=_slug-G3F431aX.js.map