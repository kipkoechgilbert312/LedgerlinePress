import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-C3AETgS6.js";
//#region src/routes/media-kit.tsx
var $$splitComponentImporter = () => import("./media-kit-BtqXRb8r.js");
var Route = createFileRoute("/media-kit")({
	loader: () => getPage({ data: "media-kit" }),
	head: ({ loaderData }) => ({ meta: [{ title: "media kit · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "media kit."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=media-kit-nS4AiOg5.js.map