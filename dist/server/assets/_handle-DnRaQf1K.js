import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { _ as getWriter } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/writer/$handle.tsx
var $$splitComponentImporter = () => import("./_handle-0cDI_bP6.js");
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

//# sourceMappingURL=_handle-DnRaQf1K.js.map