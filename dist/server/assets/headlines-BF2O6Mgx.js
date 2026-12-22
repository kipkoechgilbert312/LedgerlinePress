import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-DNmF6Jwo.js";
//#region src/routes/headlines.tsx
var $$splitComponentImporter = () => import("./headlines-BiJz8Kui.js");
var Route = createFileRoute("/headlines")({
	loader: async () => {
		try {
			return await getHome();
		} catch {
			return {
				chrome: null,
				stories: [],
				highlights: [],
				trending: [],
				forYou: [],
				lead: null
			};
		}
	},
	head: () => ({ meta: [{ title: "Headlines · LedgerlinePress" }, {
		name: "description",
		content: "Latest headlines and top stories from LedgerlinePress."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=headlines-BF2O6Mgx.js.map