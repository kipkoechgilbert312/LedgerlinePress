import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { C as jobMetaFn, p as getHome, w as jobsSearchFn } from "./api-functions-CFSt0ucL.js";
import { n as listFeaturedEmployersFn } from "./employer-branding-function-CdtrhSaG.js";
import { n as withRule } from "./seo-page-Cn69M3fL.js";
//#region src/routes/jobs/index.tsx
var $$splitComponentImporter = () => import("./jobs-CLr4eo-5.js");
var Route = createFileRoute("/jobs/")({
	head: ({ matches }) => withRule("/jobs", matches, {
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
			const [home, jobs, meta, featured] = await Promise.all([
				getHome().catch(() => null),
				jobsSearchFn({ data: { limit: 100 } }).catch(() => []),
				jobMetaFn().catch(() => ({})),
				listFeaturedEmployersFn({ data: { limit: 10 } }).catch(() => ({ employers: [] }))
			]);
			return {
				chrome: home?.chrome,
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
	staleTime: 12e4,
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=jobs-Baipwoyb.js.map