import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions--Y-h8BAz.js";
//#region src/routes/copyright.tsx
var $$splitComponentImporter = () => import("./copyright-_m8vh3Nm.js");
var Route = createFileRoute("/copyright")({
	loader: () => getPage({ data: "copyright" }),
	head: ({ loaderData }) => ({ meta: [{ title: "copyright · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "copyright."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=copyright-CXQkeKfk.js.map