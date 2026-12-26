import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-DE0Frazk.js";
import { o as getQuizFn } from "./varient-parity-lo3dmDrd.js";
//#region src/routes/quiz/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-CzAwA_r2.js");
var Route = createFileRoute("/quiz/$slug")({
	loader: async ({ params }) => {
		const [quiz, home] = await Promise.all([getQuizFn({ data: params.slug }), getHome()]);
		return {
			quiz,
			chrome: home.chrome
		};
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=_slug-CtyQiPVD.js.map