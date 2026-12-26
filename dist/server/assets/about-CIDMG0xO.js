import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-BH0vJHAf.js";
//#region src/routes/about.tsx
var $$splitComponentImporter = () => import("./about-CAIC9ZQg.js");
var Route = createFileRoute("/about")({
	loader: () => getPage({ data: "about" }),
	head: ({ loaderData }) => ({ meta: [{ title: "About · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "About Ledgerline."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=about-CIDMG0xO.js.map