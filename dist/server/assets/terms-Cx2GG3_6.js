import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-Bm_HFQTF.js";
//#region src/routes/terms.tsx
var $$splitComponentImporter = () => import("./terms-BtSLyoSp.js");
var Route = createFileRoute("/terms")({
	loader: () => getPage({ data: "terms" }),
	head: ({ loaderData }) => ({ meta: [{ title: "Terms · Ledgerline" }, {
		name: "description",
		content: loaderData?.summary ?? "Ledgerline terms."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=terms-Cx2GG3_6.js.map