import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-BH0vJHAf.js";
import { l as listElectionPollsFn } from "./election-polls-function-CuNsG1-P.js";
//#region src/routes/polls/index.tsx
var $$splitComponentImporter = () => import("./polls-uVoaPsKf.js");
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

//# sourceMappingURL=polls-BI-U6eaX.js.map