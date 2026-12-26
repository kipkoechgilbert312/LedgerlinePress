import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-BH0vJHAf.js";
//#region src/routes/media-kit.tsx
var $$splitComponentImporter = () => import("./media-kit-Cs_tkSB0.js");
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

//# sourceMappingURL=media-kit-Dvo3pcKr.js.map