import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-CBM3cqiq.js";
//#region src/routes/media-kit.tsx
var $$splitComponentImporter = () => import("./media-kit-9xF6pUUa.js");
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

//# sourceMappingURL=media-kit-B7Rnlrm1.js.map