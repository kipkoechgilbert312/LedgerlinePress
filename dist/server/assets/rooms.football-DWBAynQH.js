import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { gr as getRoomFn, p as getHome } from "./api-functions-CuxPHAhH.js";
//#region src/routes/rooms.football.tsx
var $$splitComponentImporter = () => import("./rooms.football-Bih9VMDJ.js");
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

//# sourceMappingURL=rooms.football-DWBAynQH.js.map