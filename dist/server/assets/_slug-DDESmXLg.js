import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-fJfxkxHH.js";
import { a as getFeaturePaymentMethodsFn, i as getCourseFn } from "./revenue-features-function-DtaQBaCU.js";
import { r as getCourseLearningPublicFn } from "./course-learning-function-BKu-1tJI.js";
//#region src/routes/courses/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DzkHGOHT.js");
var Route = createFileRoute("/courses/$slug")({
	loader: async ({ params }) => {
		const [home, data, pay, pub] = await Promise.all([
			getHome(),
			getCourseFn({ data: { slug: params.slug } }),
			getFeaturePaymentMethodsFn({ data: { featureKey: "courses" } }),
			getCourseLearningPublicFn({ data: { slug: params.slug } })
		]);
		return {
			chrome: home.chrome,
			course: data.course,
			methods: pay.methods,
			notesCount: pub.notesCount || 0,
			examsCount: pub.examsCount || 0,
			slug: params.slug
		};
	},
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.course?.title || "Course"} · Ledgerline` }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-DDESmXLg.js.map