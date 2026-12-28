import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
import { o as getQuizFn } from "./varient-parity-gImSt8lF.js";
import { t as pageHead } from "./seo-page-Cn69M3fL.js";
//#region src/routes/quiz/$slug.tsx
var $$splitComponentImporter = () => import("./_slug-DnBlk2au.js");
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

//# sourceMappingURL=_slug-CEA9O16v.js.map