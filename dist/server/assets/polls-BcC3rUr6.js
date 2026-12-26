import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-1dd7BmeV.js";
import { l as listElectionPollsFn } from "./election-polls-function-LIV8h2dA.js";
//#region src/routes/polls/index.tsx
var $$splitComponentImporter = () => import("./polls-RJZHlwev.js");
var Route = createFileRoute("/polls/")({
	loader: async () => {
		const [home, list] = await Promise.all([getHome(), listElectionPollsFn().catch(() => ({ polls: [] }))]);
		return {
			chrome: home.chrome,
			polls: list.polls || []
		};
	},
	head: () => ({ meta: [{ title: "Polls · Ledgerline" }, {
		name: "description",
		content: "Vote in live polls. Register, select county & constituency. Unlock results with a small token."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=polls-BcC3rUr6.js.map