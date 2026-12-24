import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getPage } from "./api-functions-C-4pwt1W.js";
//#region src/routes/contact.tsx
var $$splitComponentImporter = () => import("./contact-DsZc9Mar.js");
var Route = createFileRoute("/contact")({
	loader: () => getPage({ data: "contact" }),
	head: ({ loaderData }) => ({ meta: [
		{ title: "Contact · Ledgerline" },
		{
			name: "description",
			content: "Contact the Ledgerline desk."
		},
		{
			name: "description",
			content: loaderData ? `${loaderData.chrome.contactEmail}, ${loaderData.chrome.contactAddress}` : "Contact Ledgerline."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=contact-gv-zd5ml.js.map