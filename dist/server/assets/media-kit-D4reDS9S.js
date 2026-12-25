import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-fJfxkxHH.js";
//#region src/routes/media-kit.tsx
var $$splitComponentImporter = () => import("./media-kit-cZrcboX8.js");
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

//# sourceMappingURL=media-kit-D4reDS9S.js.map