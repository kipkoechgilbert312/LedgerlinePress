import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
//#region src/routes/headlines.tsx
var $$splitComponentImporter = () => import("./headlines-d8UNigrv.js");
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

//# sourceMappingURL=headlines-CYXkexDm.js.map