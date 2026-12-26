import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { h as getSearch } from "./api-functions-woi-5jPn.js";
//#region src/routes/search.tsx
var $$splitComponentImporter = () => import("./search-CtlDJSI2.js");
var Route = createFileRoute("/search")({
	validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q.slice(0, 80) : "" }),
	loaderDeps: ({ search }) => ({ q: search.q }),
	loader: ({ deps }) => getSearch({ data: deps.q }),
	head: ({ loaderData }) => ({ meta: [{ title: loaderData?.query ? `Search: ${loaderData.query} · ${loaderData.chrome.siteName}` : `Search · ${loaderData?.chrome.siteName ?? "Ledgerline"}` }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=search-BxjhVBp7.js.map