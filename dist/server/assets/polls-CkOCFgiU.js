import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { d as getHome } from "./api-functions-C3AETgS6.js";
import { l as listElectionPollsFn } from "./election-polls-function-CUC2I8Sh.js";
//#region src/routes/polls/index.tsx
var $$splitComponentImporter = () => import("./polls-UfTjAk-i.js");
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

//# sourceMappingURL=polls-CkOCFgiU.js.map