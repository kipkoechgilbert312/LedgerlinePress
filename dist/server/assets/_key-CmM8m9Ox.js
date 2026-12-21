import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-D9t_z3Fp.js";
import { o as getFeatureRegistryFn, s as getFeatureTermsFn, t as getAllFeatureTermsFn } from "./revenue-features-function-BaVmGlox.js";
//#region src/routes/how-it-works/$key.tsx
var $$splitComponentImporter = () => import("./_key-3auEHRS1.js");
/** Map feature key → service URL to return to after reading */
var SERVICE_HREF = {
	classifieds: "/classifieds",
	courses: "/courses",
	directory: "/directory",
	newsletter: "/newsletter",
	leads: "/leads",
	events: "/events",
	jobs: "/jobs",
	community: "/community",
	alerts: "/alerts",
	space: "/space-request",
	tips: "/earn",
	earn: "/earn",
	author_verify: "/become-author"
};
var SERVICE_LABEL = {
	classifieds: "Classifieds",
	courses: "Courses",
	directory: "Directory",
	newsletter: "Newsletter",
	leads: "Get a quote",
	events: "Events",
	jobs: "Jobs",
	community: "Community",
	alerts: "Alerts",
	space: "Request a space",
	tips: "Earn / Tips",
	earn: "Earn",
	author_verify: "Become an author"
};
var Route = createFileRoute("/how-it-works/$key")({
	loader: async ({ params }) => {
		const [home, one, all, reg] = await Promise.all([
			getHome(),
			getFeatureTermsFn({ data: { key: params.key } }),
			getAllFeatureTermsFn(),
			getFeatureRegistryFn().catch(() => ({ features: [] }))
		]);
		const feature = (reg.features || []).find((f) => f.key === params.key);
		return {
			chrome: home.chrome,
			terms: one.terms,
			all: all.terms,
			key: params.key,
			featureHref: feature?.href || SERVICE_HREF[params.key] || "/",
			featureLabel: feature?.label || SERVICE_LABEL[params.key] || "this service"
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.terms?.title || "How it works"} · Ledgerline` }, {
		name: "description",
		content: loaderData?.terms?.summary || "How Ledgerline features work."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_key-CmM8m9Ox.js.map