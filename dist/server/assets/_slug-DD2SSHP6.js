import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { s as getServiceFn } from "./services-CZ7_DJhF.js";
import { m as getPage } from "./api-functions-B-dvII7t.js";
//#region src/routes/services/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-BSwJk2PM.js");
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
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.service?.title || "Service"} · LedgerlinePress` }, {
		name: "description",
		content: loaderData?.service?.summary || "Professional career service"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-DD2SSHP6.js.map