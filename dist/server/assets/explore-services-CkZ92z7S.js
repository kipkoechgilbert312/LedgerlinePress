import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-CFSt0ucL.js";
import { s as listPublicNavFn } from "./nav-layout-function-6OJkLDDg.js";
//#region src/routes/explore-services.tsx
var $$splitComponentImporter = () => import("./explore-services-Cxb9ir8H.js");
function linksFrom(r) {
	return Array.isArray(r) ? r : r?.links || [];
}
var Route = createFileRoute("/explore-services")({
	loader: async () => {
		const [top, footer, page] = await Promise.all([
			listPublicNavFn({ data: { location: "top" } }).catch(() => []),
			listPublicNavFn({ data: { location: "footer" } }).catch(() => []),
			getPage({ data: "about" }).catch(() => null)
		]);
		return {
			links: [...linksFrom(top), ...linksFrom(footer)],
			chrome: page?.chrome
		};
	},
	head: () => ({ meta: [{ title: "Explore all services · LedgerlinePress" }, {
		name: "description",
		content: "Every LedgerlinePress service in one place: news, jobs, events, business, careers, learning, recipes, entertainment and more."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=explore-services-CkZ92z7S.js.map