import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { v as getWriter } from "./api-functions-C-4pwt1W.js";
//#region src/routes/writer/$handle.tsx
var $$splitComponentImporter = () => import("./_handle-CUyXzgok.js");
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

//# sourceMappingURL=_handle-CP39LPPb.js.map