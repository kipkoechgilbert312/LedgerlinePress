import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { a as getFeaturePaymentMethodsFn } from "./revenue-features-function-DtaQBaCU.js";
import { n as getCourseLearningFn, r as getCourseLearningPublicFn } from "./course-learning-function-BKu-1tJI.js";
//#region src/routes/courses/$slug.learn.tsx
var $$splitComponentImporter = () => import("./_slug.learn-C7b2wi4c.js");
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

//# sourceMappingURL=_slug.learn-DDo-Bmw5.js.map