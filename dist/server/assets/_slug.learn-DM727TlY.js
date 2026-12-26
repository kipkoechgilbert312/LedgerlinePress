import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { ar as getCourseLearningPublicFn, ir as getCourseLearningFn, p as getHome } from "./api-functions-1dd7BmeV.js";
import { a as getFeaturePaymentMethodsFn } from "./revenue-features-function-4ZkRyI6_.js";
//#region src/routes/courses/$slug.learn.tsx
var $$splitComponentImporter = () => import("./_slug.learn-D_0Rsbq0.js");
var Route = createFileRoute("/courses/$slug/learn")({
	loader: async ({ params }) => {
		const home = await getHome();
		let learning = null;
		try {
			learning = await getCourseLearningFn({ data: { slug: params.slug } });
		} catch {
			learning = await getCourseLearningPublicFn({ data: { slug: params.slug } });
		}
		const pay = await getFeaturePaymentMethodsFn({ data: { featureKey: "courses" } });
		return {
			chrome: home.chrome,
			learning,
			methods: pay.methods,
			slug: params.slug
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.learning?.course?.title || "Course"} · Learn · Ledgerline` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug.learn-DM727TlY.js.map