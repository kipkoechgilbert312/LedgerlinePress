import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { m as getPage } from "./api-functions-B-dvII7t.js";
//#region src/routes/contact.tsx
var $$splitComponentImporter = () => import("./contact-HeG6FGsr.js");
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

//# sourceMappingURL=contact-DjZgjIt2.js.map