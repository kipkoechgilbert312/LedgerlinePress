import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { y as getWriter } from "./api-functions-fJfxkxHH.js";
//#region src/routes/writer/$handle.tsx
var $$splitComponentImporter = () => import("./_handle-GtxujmJI.js");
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

//# sourceMappingURL=_handle-CS1HgITj.js.map