import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { f as getPage } from "./api-functions-xwkr_C8_.js";
//#region src/routes/contact.tsx
var $$splitComponentImporter = () => import("./contact-DqZ1d2_s.js");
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

//# sourceMappingURL=contact-B1KbiLXU.js.map