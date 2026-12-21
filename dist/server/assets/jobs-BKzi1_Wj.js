import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { S as jobsSearchFn, d as getHome, x as jobMetaFn } from "./api-functions-CAmKKfK4.js";
import { n as listFeaturedEmployersFn } from "./employer-branding-function-CgyNfgyL.js";
//#region src/routes/jobs/index.tsx
var $$splitComponentImporter = () => import("./jobs-D6HmnaBD.js");
var Route = createFileRoute("/jobs/")({
	head: () => ({
		meta: [
			{ title: "Jobs & Careers in Kenya & Beyond · CareerBridge · LedgerlinePress" },
			{
				name: "description",
				content: "Discover jobs, internships and remote roles on LedgerlinePress CareerBridge. Filter by location, salary, experience and type. Legitimate employers — never pay to apply."
			},
			{
				property: "og:title",
				content: "CareerBridge Jobs · LedgerlinePress"
			},
			{
				property: "og:description",
				content: "Premium job discovery with verified employers, filters and career tools."
			},
			{
				name: "robots",
				content: "index,follow,max-image-preview:large"
			}
		],
		links: [{
			rel: "canonical",
			href: "/jobs"
		}]
	}),
	loader: async () => {
		try {
			const home = await getHome();
			const jobs = await jobsSearchFn({ data: { limit: 100 } }).catch(() => []);
			const meta = await jobMetaFn().catch(() => ({}));
			const featured = await listFeaturedEmployersFn({ data: { limit: 10 } }).catch(() => ({ employers: [] }));
			return {
				chrome: home.chrome,
				jobs: Array.isArray(jobs) ? jobs : [],
				meta,
				featured
			};
		} catch (err) {
			console.error("[jobs loader]", err);
			return {
				chrome: void 0,
				jobs: [],
				meta: {},
				featured: { employers: [] }
			};
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=jobs-BKzi1_Wj.js.map