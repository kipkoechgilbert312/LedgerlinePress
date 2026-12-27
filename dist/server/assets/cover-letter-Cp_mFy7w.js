import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { s as getServiceFn } from "./services-C0hEUuWb.js";
import { m as getPage } from "./api-functions-CWfW-hv-.js";
//#region src/routes/services/cover-letter.tsx
var $$splitComponentImporter = () => import("./cover-letter-BEuqiKPW.js");
/** Cover letter ordering page. The product, copy and price are managed in the admin. */
var Route = createFileRoute("/services/cover-letter")({
	loader: async () => {
		const [service, page] = await Promise.all([getServiceFn({ data: { slug: "cover-letter" } }).catch(() => null), getPage({ data: "about" }).catch(() => null)]);
		return {
			service,
			chrome: page?.chrome
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.service?.salesHeadline || "Cover letter"} · LedgerlinePress` }, {
		name: "description",
		content: loaderData?.service?.summary || "Professional cover letter written by our desk."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=cover-letter-Cp_mFy7w.js.map