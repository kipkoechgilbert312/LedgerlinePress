import { n as createFileRoute, t as lazyRouteComponent } from "./lazyRouteComponent-Dl9bzqfj.js";
import { p as getHome } from "./api-functions-CBM3cqiq.js";
//#region src/routes/community.inbox.tsx
var $$splitComponentImporter = () => import("./community.inbox-Ck4xfFB6.js");
var Route = createFileRoute("/community/inbox")({
	loader: async () => ({ chrome: (await getHome()).chrome }),
	head: () => ({ meta: [{ title: "Inbox · Community" }, {
		name: "robots",
		content: "noindex"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };

//# sourceMappingURL=community.inbox-BEUff1uh.js.map