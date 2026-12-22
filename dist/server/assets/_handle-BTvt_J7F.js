import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { _ as getWriter } from "./api-functions--Y-h8BAz.js";
//#region src/routes/writer/$handle.tsx
var $$splitComponentImporter = () => import("./_handle-DmT4_1WM.js");
var Route = createFileRoute("/writer/$handle")({
	loader: ({ params }) => getWriter({ data: params.handle }),
	head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `${loaderData.name} · Ledgerline` : "Writer · Ledgerline" }, {
		name: "description",
		content: loaderData?.bio || "A Ledgerline correspondent."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_handle-BTvt_J7F.js.map