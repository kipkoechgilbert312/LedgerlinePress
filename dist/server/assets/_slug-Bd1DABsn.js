import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CFSt0ucL.js";
import { o as getQuizFn } from "./varient-parity-DcTlDyfm.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/quiz/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-BofPSb_4.js");
var Route = createFileRoute("/quiz/$slug")({
	head: ({ params, matches }) => {
		const name = params.slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
		return pageHead(`/quiz/${params.slug}`, name, `${name}: details on LedgerlinePress.`, matches);
	},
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

//# sourceMappingURL=_slug-Bd1DABsn.js.map