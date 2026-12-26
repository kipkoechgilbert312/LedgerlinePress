import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { gr as getRoomFn, p as getHome } from "./api-functions-BH0vJHAf.js";
//#region src/routes/rooms.chat.tsx
var $$splitComponentImporter = () => import("./rooms.chat-CJjzkubo.js");
var Route = createFileRoute("/rooms/chat")({
	loader: async () => {
		const home = await getHome();
		const room = await getRoomFn({ data: { kind: "chat" } });
		return {
			chrome: home.chrome,
			room
		};
	},
	head: () => ({ meta: [{ title: "Community chat · Ledgerline" }, {
		name: "description",
		content: "Moderated discussion room for news and public affairs."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=rooms.chat-DrCkw5Xw.js.map