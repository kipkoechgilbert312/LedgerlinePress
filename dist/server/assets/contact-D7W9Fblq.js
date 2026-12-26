import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-1dd7BmeV.js";
//#region src/routes/contact.tsx
var $$splitComponentImporter = () => import("./contact-nRn-Ta57.js");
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

//# sourceMappingURL=contact-D7W9Fblq.js.map