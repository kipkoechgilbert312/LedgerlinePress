import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { Vn as getRoomFn, d as getHome } from "./api-functions-CAmKKfK4.js";
//#region src/routes/rooms.football.tsx
var $$splitComponentImporter = () => import("./rooms.football-DNaPOQ_7.js");
var Route = createFileRoute("/rooms/football")({
	loader: async () => {
		const home = await getHome();
		const room = await getRoomFn({ data: { kind: "football" } });
		return {
			chrome: home.chrome,
			room
		};
	},
	head: () => ({ meta: [{ title: "Football updates · Ledgerline" }, {
		name: "description",
		content: "Football discussion, match talk, and community notices."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=rooms.football-CysvJ7iq.js.map